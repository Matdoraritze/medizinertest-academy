import { render } from 'preact';
import '@fontsource-variable/gabarito/index.css';
import '@fontsource-variable/atkinson-hyperlegible-next/index.css';
import './styles/base.css';
import './styles/ui.css';
import './styles/worlds.css';
import './styles/skins.css';
import './styles/play.css';
import './styles/screens.css';
import './styles/plus.css';
import './styles/bosses.css';
import './styles/motion.css';
import { App, Guard } from './app';
import { startIris } from './lib/iris';
import { registerSW } from './pwa';
import { applySettings } from './state/settings';
import { load } from './state/store';

let theme = 'standard'; try { theme = localStorage.getItem('mta.theme') ?? theme; } catch { /* gesperrt */ }
applySettings(theme);
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applySettings());
startIris();
render(<Guard><App /></Guard>, document.getElementById('app')!);
void load();
registerSW();
