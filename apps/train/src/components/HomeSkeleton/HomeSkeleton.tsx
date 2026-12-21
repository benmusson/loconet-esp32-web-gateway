import useMapGeometry from '../../hooks/useMapGeometry'
import DepartureRow from '../DepartureRow'
import StationClock from '../StationClock'

const ROWS = ['first', 'second', 'third']

/**
 * The station while the train and its settings are on their way: the ticket, an empty village,
 * the departure board and the action bar, each at its final size, so nothing moves when they
 * fill in.
 */
export default function HomeSkeleton({ message }: { message: string | null }) {
  const geometry = useMapGeometry()
  return (
    <div className="home home-skeleton" aria-busy>
      <div className="home-stage">
        <div className="home-map">
          <figure
            className="village-map"
            data-shape={geometry.vertical ? 'tall' : 'wide'}
          >
            <svg
              className="map-drawing"
              viewBox={`0 0 ${geometry.width} ${geometry.height}`}
              aria-hidden
            />
          </figure>
        </div>
        <div className="home-ticket">
          <section className="status-card">
            <p className="status-card-headline" role="status">
              {message}
            </p>
          </section>
        </div>
        <div className="home-board">
          <section className="departure-board" aria-hidden>
            <header className="departure-board-head">
              <h2>Departures</h2>
              <StationClock />
            </header>
            <p className="departure-board-now" />
            <div className="departure-board-columns">
              <span>Departs</span>
              <span>To</span>
              <span>Arrives</span>
            </div>
            <ol className="departure-board-rows">
              {ROWS.map((row) => (
                <DepartureRow key={row} row={null} />
              ))}
            </ol>
            <p className="departure-board-call" />
          </section>
        </div>
        <div className="home-dock">
          <div className="home-actions">
            <div className="main-action">
              <div className="main-action-note" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
