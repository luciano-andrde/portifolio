import { Component, Suspense, type ReactNode } from 'react'

/** Keeps the page working when a 3D scene is loading or cannot run, for example without WebGL. */
export default class Safe3D extends Component<{ children: ReactNode, fallback?: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() {
    const { children, fallback = null } = this.props
    return this.state.failed ? fallback : <Suspense fallback={fallback}>{children}</Suspense>
  }
}
