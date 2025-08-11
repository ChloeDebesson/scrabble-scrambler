import { render } from 'preact';
import { Dashboard } from './components/dashboard';

import preactLogo from './assets/preact.svg';
import './style.css';

export function App() {
	return (
		<div>
			<Dashboard />
		</div>
	);
}

render(<App />, document.getElementById('app'));
