import { Component, type ReactNode } from 'react'

export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean; attempt: number }> {
  state = { failed: false, attempt: 0 }
  static getDerivedStateFromError() { return { failed: true } }
  render() {
    if (this.state.failed) return <main className="workspace shell">
      <section className="panel" role="alert"><h1>Something went wrong</h1>
        <p>Try loading the workspace again.</p>
        <button className="button button-primary" onClick={() => this.setState(s => ({ failed: false, attempt: s.attempt + 1 }))}>Try again</button>
      </section>
    </main>
    return <div key={this.state.attempt}>{this.props.children}</div>
  }
}
