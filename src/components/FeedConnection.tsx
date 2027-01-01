import { AlertCircle, RefreshCw } from 'lucide-react'
import { useFeed } from '../data/marketFeed'
export function FeedStatus() {
  const { error, connected, loading, refresh } = useFeed()
  if (!error) return null
  return <div className="service-error" role="alert"><AlertCircle size={19} />
    <span>{error} {connected ? 'Showing the last received quotes.' : 'Showing illustrative prices.'}</span>
    <button className="button button-secondary" disabled={loading} onClick={refresh}><RefreshCw size={15} /> Retry</button>
  </div>
}