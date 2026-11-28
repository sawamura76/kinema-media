//! Read Windows XInput directly when WebView2 does not expose a controller.
use serde::Serialize;
#[derive(Serialize)]
pub struct Pad { id: String, connected: bool, mapping: String, buttons: Vec<Button>, axes: Vec<f64> }
#[derive(Serialize)]
struct Button { pressed: bool, value: f64 }
#[cfg(any(windows,test))]
#[repr(C)]
#[derive(Default)]
struct XGamepad { buttons:u16, left_trigger:u8, right_trigger:u8, lx:i16, ly:i16, rx:i16, ry:i16 }
#[cfg(any(windows,test))]
#[repr(C)]
#[derive(Default)]
struct XState { packet:u32, gamepad:XGamepad }
#[cfg(windows)]
#[link(name="xinput")]
unsafe extern "system" { fn XInputGetState(index:u32,state:*mut XState)->u32; }
#[cfg(any(windows,test))]
fn axis(value:i16)->f64 { if value<0 {value as f64/32768.0} else {value as f64/32767.0} }
#[cfg(any(windows,test))]
fn normalize(index:u32,g:&XGamepad)->Pad {
 let masks=[0x1000,0x2000,0x4000,0x8000,0x0100,0x0200,0,0,0x0020,0x0010,0x0040,0x0080,1,2,4,8];
 let buttons=masks.iter().enumerate().map(|(i,mask)|{let value=match i {6=>g.left_trigger as f64/255.0,7=>g.right_trigger as f64/255.0,_=>if g.buttons&mask!=0 {1.0} else {0.0}};Button{pressed:value>0.5,value}}).collect();
 Pad{id:format!("Windows controller {}",index+1),connected:true,mapping:"standard".into(),buttons,axes:vec![axis(g.lx),-axis(g.ly),axis(g.rx),-axis(g.ry)]}
}
fn read()->Vec<Pad>{
 #[cfg(windows)]
 {let mut pads=Vec::new();for index in 0..4 {let mut state=XState::default();
 // SAFETY: state has the documented XINPUT_STATE C layout and a valid writable pointer.
 if unsafe{XInputGetState(index,&mut state)}==0 {pads.push(normalize(index,&state.gamepad));}}pads}
 #[cfg(not(windows))]
 {Vec::new()}
}
#[tauri::command]
pub async fn controller_states()->Vec<Pad>{tauri::async_runtime::spawn_blocking(read).await.unwrap_or_default()}
#[cfg(test)]
mod tests {
 use super::*;
 #[test] fn windows_poll_returns_only_valid_slots(){let pads=read();assert!(pads.len()<=4);for pad in pads{assert_eq!(pad.buttons.len(),16);assert_eq!(pad.axes.len(),4);assert!(pad.axes.iter().all(|v|(-1.0..=1.0).contains(v)));}}
 #[test] fn ffi_layout_matches_windows(){assert_eq!(std::mem::size_of::<XGamepad>(),12);assert_eq!(std::mem::size_of::<XState>(),16);}
 #[test] fn buttons_match_browser_standard_order(){let pad=normalize(0,&XGamepad{buttons:0x1000|0x0200|1,left_trigger:255,..Default::default()});for i in [0,5,6,12]{assert!(pad.buttons[i].pressed);}for i in [1,2,3,4,7,8,9,10,11,13,14,15]{assert!(!pad.buttons[i].pressed);}assert_eq!(pad.buttons[6].value,1.0);}
 #[test] fn axes_are_normalized_and_vertical_is_inverted(){let pad=normalize(3,&XGamepad{lx:-32768,ly:32767,rx:32767,ry:-32768,..Default::default()});assert_eq!(pad.axes,vec![-1.0,-1.0,1.0,1.0]);assert_eq!(pad.id,"Windows controller 4");}
}
