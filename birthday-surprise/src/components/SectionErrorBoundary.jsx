import { Component } from 'react'

/**
 * Prevents runtime/WebGL errors inside one section from breaking the whole birthday page.
 */
export default class SectionErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error) {
    if (this.props.onError) this.props.onError(error)
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback
      return (
        <div className="section-fallback-card glass-card" role="status">
          <p>✨ Part of this little section couldn&apos;t load on this device, but everything else works!</p>
          <button
            type="button"
            className="btn-pastel"
            onClick={() => this.setState({ hasError: false })}
          >
            Try Again
          </button>
        </div>
      )
    }
    return this.props.children
  }
}
