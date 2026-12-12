/**
 * Settings → Playback → Opening videos: offering Rewind:Replay Media Center to Windows as a video
 * player (default_player.rs), and taking the offer back. On Linux, the
 * unpacked folder's way to the app menu and "Open with" (app_menu.rs).
 *
 * Windows does not let a program make itself the default; the offer puts
 * Rewind:Replay Media Center in each video type's "Open with" and in Default apps, and opens
 * Rewind:Replay Media Center's page there for the choice. Only where the system has that
 * (`offers_player`).
 */
import { useEffect, useState } from 'react';
import ConfirmButton from './ConfirmButton';
import FocusButton from './FocusButton';
import FocusGroup from './FocusGroup';
import { userError } from './errors';
import { offerAsPlayer, openDefaultApps, playerOffer, removeAsPlayer } from './api';

export default function VideoPlayerSection({ linux }: { linux: boolean }) {
  const [offered, setOffered] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    playerOffer()
      .then((answer) => live && setOffered(answer.offered))
      .catch((e: unknown) => live && setError(userError(e)));
    return () => {
      live = false;
    };
  }, []);

  const run = (action: () => Promise<void>) => {
    setError(null);
    action()
      .then(playerOffer)
      .then((answer) => setOffered(answer.offered))
      .catch((e: unknown) => setError(userError(e)));
  };

  return (
    <section className="settings-section">
      <h2>Opening videos</h2>
      <p className="settings-intro">
        Rewind:Replay Media Center plays any video you open with it from {linux ? 'your file manager' : 'File Explorer'},
        or drop on its window, whether
        or not it is in your library. One in the library plays as itself; any other is remembered
        where you stopped. Started for a video, Rewind:Replay Media Center closes when the video is done.
      </p>
      {offered === null && !error ? null : linux ? (
        <>
          <FocusGroup kind="row" className="settings-row">
            {offered ? (
              <ConfirmButton
                className="btn-secondary"
                confirmLabel="Yes, take Rewind:Replay Media Center out"
                onConfirm={() => run(removeAsPlayer)}
              >
                Take Rewind:Replay Media Center out of the app menu
              </ConfirmButton>
            ) : (
              <FocusButton
                className="btn-secondary"
                onSelect={() => run(offerAsPlayer)}
              >
                Add Rewind:Replay Media Center to the app menu
              </FocusButton>
            )}
          </FocusGroup>
          <p className="settings-hint">
            {offered
              ? 'Rewind:Replay Media Center is in the app menu and in Open with for video files, from this folder. '
              : 'Puts this folder’s Rewind:Replay Media Center in the app menu and in Open with for video files. '}
            Your file manager is where you choose which program opens each kind of video.
          </p>
        </>
      ) : offered ? (
        <>
          <FocusGroup kind="row" className="settings-row">
            <FocusButton
              className="btn-secondary"
              onSelect={() => run(openDefaultApps)}
            >
              Choose what Rewind:Replay Media Center opens
            </FocusButton>
            <ConfirmButton
              className="btn-secondary"
              confirmLabel="Yes, remove Rewind:Replay Media Center"
              onConfirm={() => run(removeAsPlayer)}
            >
              Remove
            </ConfirmButton>
          </FocusGroup>
          <p className="settings-hint">
            Rewind:Replay Media Center is in Open with for video files, and in Windows&rsquo; Default apps, where you
            choose which kinds of video it opens. Remove takes it out of both again.
          </p>
        </>
      ) : (
        <>
          <FocusGroup kind="row" className="settings-row">
            <FocusButton
              className="btn-secondary"
              onSelect={() => run(offerAsPlayer)}
            >
              Offer Rewind:Replay Media Center as a video player
            </FocusButton>
          </FocusGroup>
          <p className="settings-hint">
            Puts Rewind:Replay Media Center in Open with for video files and opens Windows&rsquo; Default apps, where
            you choose which kinds of video Rewind:Replay Media Center opens. Windows does not let a program choose
            that for itself.
          </p>
        </>
      )}
      {error && <p className="settings-error">{error}</p>}
    </section>
  );
}
