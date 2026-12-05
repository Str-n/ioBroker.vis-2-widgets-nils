const fs = require('node:fs');
const path = require('node:path');
const { createTheme } = require('../src-widgets/node_modules/@mui/material/styles');

const publicDir = path.resolve(__dirname, '../src-widgets/public');
const presetNames = ['ocean', 'daytime', 'midnight', 'plum', 'happymode', 'graphite', 'christmas'];
const banner = '/* Generated from themes/*.json by npm run theme:generate. Do not edit. */\n';
let tokenCss = `${banner}/* Namespaced tokens inherit into widgets and project layouts. */\n`;
let projectCss = `${banner}/* Explicit project-wide compatibility opt-in; includes the editor's MUI CSS. */\n@import url('./smarthome.css');\n`;

for (const name of presetNames) {
    const preset = JSON.parse(fs.readFileSync(path.join(publicDir, `themes/${name}.json`), 'utf8'));
    const theme = createTheme({ ...preset, cssVariables: true });
    const p = theme.palette;
    const s = theme.smartHome;
    const tokens = {
        'color-scheme': preset.defaultColorScheme,
        bg: p.background.default,
        surface: p.background.paper,
        'surface-2': s.surfaceRaised,
        floor: p.background.default,
        wall: s.wall,
        'floorplan-fill-opacity': s.floorplan.fillOpacity,
        'floorplan-inner-opacity': s.floorplan.innerWallOpacity,
        'floorplan-outer-width': s.floorplan.outerWallWidth,
        'floorplan-inner-width': s.floorplan.innerWallWidth,
        'floorplan-shadow': s.floorplan.shadow,
        primary: p.primary.main,
        'primary-contrast': p.primary.contrastText,
        secondary: p.secondary.main,
        info: p.info.main,
        success: p.success.main,
        warning: p.warning.main,
        error: p.error.main,
        text: p.text.primary,
        'text-secondary': p.text.secondary,
        divider: p.divider,
        'control-off': p.text.disabled,
        'control-on': s.lightOn,
        'switch-on': s.switchOn,
        'switch-off': s.switchOff,
        'blind-scene-background': s.blindScene.background,
        'blind-scene-frame': s.blindScene.frame,
        'blind-scene-frame-inner': s.blindScene.frameInner,
        'blind-scene-glass-top': s.blindScene.glassTop,
        'blind-scene-glass-bottom': s.blindScene.glassBottom,
        'blind-scene-hill': s.blindScene.hill,
        'blind-scene-hill-mid': s.blindScene.hillMid,
        'blind-scene-hill-deep': s.blindScene.hillDeep,
        'blind-scene-person': s.blindScene.person,
        'blind-scene-sun': s.blindScene.sun,
        'blind-scene-slat': s.blindScene.slat,
        'blind-scene-slat-line': s.blindScene.slatLine,
        focus: p.mode === 'light' ? p.secondary.main : p.secondary.light,
        'radius-card': s.radiusCard,
        'radius-control': s.radiusControl,
        'radius-chip': s.radiusChip,
        'shadow-control': s.shadowControl,
        'shadow-card': s.shadowCard,
        'shadow-badge': s.shadowBadge,
    };
    const declarations = Object.entries(tokens)
        .map(([key, value]) => `    --sh-${key}: ${value};`)
        .join('\n');
    const selector = name === 'ocean' ? ':where(:root)' : `:root[data-sh-theme="${name}"]`;
    tokenCss += `${selector} {\n${declarations}\n}\n`;

    // Ask MUI to generate every palette value, including channels and component colors.
    // This compatibility sheet changes CSS only; it cannot replace the host's JS theme.
    const variables = Object.assign({}, ...theme.generateStyleSheets().map(sheet => sheet[':root'] || {}));
    const paletteCss = Object.entries(variables)
        .filter(([key]) => key.startsWith('--mui-palette-'))
        .map(([key, value]) => `    ${key}: ${value};`)
        .join('\n');
    const aliases = {
        '--color-bg': 'var(--sh-bg)',
        '--color-bg-widget': 'var(--sh-bg)',
        '--color-secondary': 'var(--sh-secondary)',
        '--color-third': 'var(--sh-focus)',
        '--color-text-light': 'var(--sh-text)',
        '--color-text-dark': 'var(--mui-palette-secondary-contrastText)',
        '--color-border': 'var(--sh-surface)',
        '--color-shadow': s.legacyShadowColor,
        '--color-success': 'var(--sh-success)',
        '--color-warning': 'var(--sh-warning)',
        '--color-error': 'var(--sh-error)',
        '--light-on': 'var(--sh-control-on)',
        '--light-off': 'var(--sh-control-off)',
        '--mui-palette-primary-main-hover': 'var(--mui-palette-primary-light)',
    };
    const aliasCss = Object.entries(aliases)
        .map(([key, value]) => `    ${key}: ${value};`)
        .join('\n');
    const projectSelector = name === 'ocean' ? ':root' : `:root[data-sh-theme="${name}"]`;
    projectCss += `\n${projectSelector} {\n${paletteCss}\n${aliasCss}\n}\n`;
}

const outputs = { 'smarthome-tokens.css': tokenCss, 'smarthome-project.css': projectCss };
for (const [name, contents] of Object.entries(outputs)) {
    const file = path.join(publicDir, name);
    if (process.argv.includes('--check')) {
        if (!fs.existsSync(file) || fs.readFileSync(file, 'utf8') !== contents) {
            throw new Error(`${name} is out of date. Run npm run theme:generate.`);
        }
    } else {
        fs.writeFileSync(file, contents);
    }
}
console.log(
    process.argv.includes('--check') ? 'Theme CSS matches all presets.' : 'Generated theme CSS for all presets.',
);
