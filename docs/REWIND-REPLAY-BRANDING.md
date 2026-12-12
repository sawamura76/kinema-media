# Rewind:Replay Media Center

Display branding changed in 0.22.65. The selected dark logo is bundled at public/rewind-replay-brand.png; the header uses the existing tape icon and live white lettering, coral colon and Media Center subtitle. Original icon retained.

Compatibility: local.kinema.media, localStorage keys, event names, repository/update URL, and Rust crate remain stable so existing data, controllers, shortcuts and update lookup continue to work. These are internal identifiers, not the display brand. No library migration is needed.

Logo concept generated with the built-in image tool from the supplied tape icon. Prompt: clean dark horizontal lockup, existing split VHS/cassette icon left; exact Rewind:Replay wordmark in white with coral colon; smaller letterspaced MEDIA CENTER below; charcoal background, no retro stripes.

Tauri productName uses Rewind Replay Media Center because its filename-safety validation disallows colons. The window title, logo and all display copy use Rewind:Replay Media Center.

Windows executable is rewind-replay.exe. The launcher and build scripts use this filename. Existing shortcuts to kinema-media.exe should be pointed to rewind-replay.exe.
