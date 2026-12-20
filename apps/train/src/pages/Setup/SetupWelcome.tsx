/**
 * Setup step 1: what is about to happen.
 */
export default function SetupWelcome() {
  return (
    <div className="setup-welcome">
      <p className="setup-done-mark" aria-hidden>
        ✦
      </p>
      <p className="setup-intro">
        Let's get the Christmas train ready. It takes about five minutes: put
        the train on the track, let it drive one lap to learn the way round,
        name the stops, and pick when the show runs.
      </p>
    </div>
  )
}
