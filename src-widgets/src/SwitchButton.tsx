import React from 'react';

import { Fab, Popover, Slider, SvgIcon } from '@mui/material';
import {
    Brightness6,
    DeviceThermostat,
    FlashOn,
    FlashOff,
    Lightbulb,
    LightbulbOutlined,
    PowerSettingsNew,
    PowerSettingsNewRounded,
    ToggleOn,
    ToggleOff,
} from '@mui/icons-material';

import { Icon } from '@iobroker/gui-components';
import type { RxRenderWidgetProps, RxWidgetInfo, VisRxWidgetProps, VisRxWidgetState } from '@iobroker/types-vis-2';

import Generic from './Generic';
import { useSelectedTheme } from './theme/themeSelection';
import '../public/smarthome.css';

const MATERIAL_ICON_MAP: Record<string, React.ElementType> = {
    flashon: FlashOn,
    flash_off: FlashOff,
    'flash-off': FlashOff,
    flashonoutlined: FlashOn,
    bulb: Lightbulb,
    lightbulb: Lightbulb,
    'lightbulb-outlined': LightbulbOutlined,
    lightbulboutlined: LightbulbOutlined,
    power: PowerSettingsNew,
    power_settings_new: PowerSettingsNew,
    'power-settings-new': PowerSettingsNew,
    power_settings_new_rounded: PowerSettingsNewRounded,
    'power-settings-new-rounded': PowerSettingsNewRounded,
    toggleon: ToggleOn,
    toggle_off: ToggleOff,
    'toggle-off': ToggleOff,
    toggleoff: ToggleOff,
};

interface SwitchButtonRxData {
    oid: string;
    statusValue?: string | number | boolean;
    action?: 'toggle' | 'off' | 'on' | 'value';
    targetValue?: string | number | boolean;
    brightness?: string;
    color_temperature?: string;
    color_temperature_scale?: number | string;
    'icon-on'?: string;
    'icon-off'?: string;
    color?: string;
    colorOn?: string;
    colorOff?: string;
    background?: string;
    backgroundOn?: string;
    backgroundOff?: string;
    readOnly: boolean | 'true';
}

type LightControl = 'brightness' | 'color_temperature';

interface SwitchButtonState extends VisRxWidgetState {
    controlsOpen?: boolean;
    controlObjects?: Partial<Record<LightControl, ioBroker.StateObject>>;
    controlValues?: Partial<Record<LightControl, number>>;
}

const LONG_PRESS_DELAY = 600;
const iconStyle = { width: '70%', height: '70%' };

function normalizeMaterialIconName(iconName?: string): string {
    return (iconName || '').trim().toLowerCase().replace(/\s+/g, '-').replace(/_+/g, '-').replace(/-+/g, '-');
}

function getIconFromName(iconName?: string): React.ElementType | null {
    if (!iconName) {
        return PowerSettingsNew;
    }

    const normalized = normalizeMaterialIconName(iconName);
    const directMatch = MATERIAL_ICON_MAP[normalized];
    if (directMatch) {
        return directMatch;
    }

    const stripped = normalized.replace(/^mdi:/, '').replace(/^material-icons:/, '');
    if (stripped && MATERIAL_ICON_MAP[stripped]) {
        return MATERIAL_ICON_MAP[stripped];
    }

    return null;
}

function isBulbIcon(icon: React.ElementType | null): icon is typeof Lightbulb {
    return icon === Lightbulb || icon === LightbulbOutlined;
}

function LightIcon({ bulb: Bulb, lit }: { bulb: typeof Lightbulb; lit: boolean }): React.JSX.Element {
    const theme = useSelectedTheme();
    const waxGradientId = `${React.useId()}-wax`;
    if (theme !== 'christmas') {
        return <Bulb style={iconStyle} />;
    }

    return (
        <SvgIcon
            data-sh-icon="candle"
            style={{ ...iconStyle, overflow: 'visible' }}
        >
            {lit ? (
                <>
                    <defs>
                        <linearGradient id={waxGradientId}>
                            <stop stopColor="#D79442" />
                            <stop
                                offset="32%"
                                stopColor="#FFDB96"
                            />
                            <stop
                                offset="100%"
                                stopColor="#E4AC61"
                            />
                        </linearGradient>
                    </defs>
                    <path
                        d="M7.6 11.8h8.8v10.1c0 1.7-8.8 1.7-8.8 0Z"
                        fill={`url(#${waxGradientId})`}
                    />
                    <ellipse
                        cx="12"
                        cy="11.8"
                        rx="4.4"
                        ry="1.3"
                        fill="#FFE8AE"
                    />
                    <path
                        d="M9.6 12.8v4.7m1.7-4.4v2.1"
                        fill="none"
                        stroke="#FFF2C4"
                        strokeOpacity="0.7"
                        strokeWidth="0.7"
                        strokeLinecap="round"
                    />
                    <path
                        d="M12 11.9v-2.7"
                        stroke="#8A633C"
                        strokeWidth="0.7"
                        strokeLinecap="round"
                    />
                    <g
                        data-sh-flame=""
                        className="sh-candle-flame"
                    >
                        <path
                            d="M12 0.6c-0.6 2.9-1.9 5-1.9 7.1 0 1.4 0.8 2.3 1.9 2.3s1.9-0.9 1.9-2.3c0-2.1-1.3-4.6-1.9-7.1Z"
                            fill="#FFC36A"
                        />
                        <path
                            d="M12 3.3c-0.4 1.8-1 3.3-1 4.5 0 0.8 0.4 1.4 1 1.4s1-0.6 1-1.4c0-1.2-0.6-2.9-1-4.5Z"
                            fill="#FFF8DA"
                        />
                    </g>
                </>
            ) : (
                <g
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.55"
                    strokeLinecap="round"
                >
                    <path d="M12 4v3" />
                    <rect
                        x="8"
                        y="9"
                        width="8"
                        height="13"
                        rx="1"
                    />
                </g>
            )}
        </SvgIcon>
    );
}

export default class SwitchButton extends Generic<SwitchButtonRxData, SwitchButtonState> {
    static smartHomeTheme = true;

    static getWidgetInfo(): RxWidgetInfo {
        return {
            id: 'tplNils2SwitchButton',
            visSet: 'vis-2-widgets-nils-fork',
            visName: 'Switch button',
            visWidgetLabel: 'switch_button',
            visAttrs: [
                {
                    name: 'common',
                    fields: [
                        {
                            name: 'oid',
                            type: 'id',
                            label: 'switch_button_oid',
                        },
                        {
                            name: 'statusValue',
                            type: 'text',
                            label: 'switch_button_status_value',
                            noButton: true,
                            clearButton: true,
                        },
                        {
                            name: 'action',
                            type: 'select',
                            label: 'switch_button_action',
                            options: [
                                { value: 'toggle', label: 'switch_button_action_toggle' },
                                { value: 'off', label: 'switch_button_action_off' },
                                { value: 'on', label: 'switch_button_action_on' },
                                { value: 'value', label: 'switch_button_action_value' },
                            ],
                            default: 'toggle',
                        },
                        {
                            name: 'targetValue',
                            type: 'text',
                            label: 'switch_button_target_value',
                            default: '0',
                            noButton: true,
                            hidden: 'data.action !== "value"',
                        },
                        {
                            name: 'brightness',
                            type: 'id',
                            label: 'brightness',
                        },
                        {
                            name: 'color_temperature',
                            type: 'id',
                            label: 'color_temperature',
                        },
                        {
                            name: 'color_temperature_scale',
                            type: 'number',
                            min: 0.01,
                            max: 1000,
                            default: 1,
                            label: 'color_temperature_scale',
                            hidden: '!data.color_temperature || data.color_temperature === "nothing_selected"',
                        },
                        {
                            name: 'color',
                            type: 'color',
                            label: 'switch_button_color',
                        },
                        {
                            name: 'colorOn',
                            type: 'color',
                            label: 'switch_button_color_on',
                        },
                        {
                            name: 'colorOff',
                            type: 'color',
                            label: 'switch_button_color_off',
                        },
                        {
                            name: 'background',
                            type: 'color',
                            label: 'switch_button_background',
                        },
                        {
                            name: 'backgroundOn',
                            type: 'color',
                            label: 'switch_button_background_on',
                        },
                        {
                            name: 'backgroundOff',
                            type: 'color',
                            label: 'switch_button_background_off',
                        },
                        {
                            name: 'readOnly',
                            type: 'checkbox',
                            label: 'read_only',
                            noBinding: false,
                        },
                        {
                            name: 'icon-on',
                            type: 'icon64',
                            label: 'switch_button_on_icon',
                        },
                        {
                            name: 'icon-off',
                            type: 'icon64',
                            label: 'switch_button_off_icon',
                        },
                    ],
                },
            ],
            visDefaultStyle: {
                position: 'absolute',
                width: 40,
                height: 40,
                display: 'inline-block',
            },
            visPrev: 'widgets/vis-2-widgets-nils-fork/img/prev_switch_button.png',
        };
    }

    getWidgetInfo(): RxWidgetInfo {
        return SwitchButton.getWidgetInfo();
    }

    private readonly fabRef = React.createRef<HTMLButtonElement>();

    private longPressTimer: ReturnType<typeof setTimeout> | null = null;

    private longPressTriggered = false;

    private get isEditing(): boolean {
        return this.props.editMode || this.state.editMode;
    }

    async componentDidMount(): Promise<void> {
        super.componentDidMount();
        await this.readControlObjects();
    }

    componentDidUpdate(prevProps: VisRxWidgetProps, prevState: typeof this.state): void {
        super.componentDidUpdate(prevProps, prevState);
        if (this.isEditing && !prevProps.editMode && !prevState.editMode) {
            this.cancelLongPress();
            this.longPressTriggered = false;
            if (this.state.controlsOpen) {
                this.setState({ controlsOpen: false });
            }
        }
    }

    componentWillUnmount(): void {
        this.cancelLongPress();
        super.componentWillUnmount();
    }

    async onRxDataChanged(): Promise<void> {
        this.cancelLongPress();
        await this.readControlObjects();
    }

    private getControlId(control: LightControl): string | undefined {
        const id = this.state.rxData[control];
        return id && id !== 'nothing_selected' ? id : undefined;
    }

    private getAction(): 'toggle' | 'off' | 'on' | 'value' {
        const action = this.state.rxData.action;
        return action === 'off' || action === 'on' || action === 'value' ? action : 'toggle';
    }

    private async readControlObjects(): Promise<void> {
        const controls: LightControl[] = ['brightness', 'color_temperature'];
        const ids = controls.map(control => this.getControlId(control)).filter((id): id is string => !!id);
        const objects =
            (ids.length
                ? ((await this.props.context.socket.getObjectsById(ids)) as
                      | Record<string, ioBroker.StateObject>
                      | undefined)
                : {}) || {};
        const controlObjects: Partial<Record<LightControl, ioBroker.StateObject>> = {};

        controls.forEach(control => {
            const id = this.getControlId(control);
            if (id && objects[id]) {
                controlObjects[control] = objects[id];
            }
        });
        this.setState({ controlObjects });
    }

    private cancelLongPress = (): void => {
        if (this.longPressTimer) {
            clearTimeout(this.longPressTimer);
            this.longPressTimer = null;
        }
    };

    private getControlScale(control: LightControl): number {
        if (control !== 'color_temperature') {
            return 1;
        }

        const scale = Number(this.state.rxData.color_temperature_scale);
        return Number.isFinite(scale) && scale > 0 ? scale : 1;
    }

    private getControlRange(control: LightControl): { min: number; max: number; step: number; unit: string } {
        const common = this.state.controlObjects?.[control]?.common;
        const defaultRange =
            control === 'brightness' ? { min: 0, max: 100, step: 1 } : { min: 2700, max: 6500, step: 50 };
        const scale = this.getControlScale(control);
        const rawMin = typeof common?.min === 'number' ? common.min : defaultRange.min / scale;
        const rawMax = typeof common?.max === 'number' && common.max > rawMin ? common.max : defaultRange.max / scale;
        const rawStep = typeof common?.step === 'number' && common.step > 0 ? common.step : defaultRange.step / scale;
        const min = rawMin * scale;
        const max = rawMax * scale;
        const step = rawStep * scale;
        const unit = typeof common?.unit === 'string' ? common.unit : control === 'brightness' ? '%' : 'K';
        return { min, max, step, unit };
    }

    private getControlValue(control: LightControl): number {
        const range = this.getControlRange(control);
        const value = Number(this.state.values[`${this.getControlId(control)}.val`]) * this.getControlScale(control);
        return Number.isFinite(value) ? Math.min(range.max, Math.max(range.min, value)) : range.min;
    }

    private openControls = (rawValue: unknown): void => {
        if (this.isEditing) {
            return;
        }

        const controls = (['brightness', 'color_temperature'] as LightControl[]).filter(control =>
            this.getControlId(control),
        );
        if (!controls.length) {
            return;
        }

        this.longPressTriggered = true;
        const action = this.getAction();
        if (action !== 'toggle' || !this.isOn(rawValue)) {
            this.writePressValue(rawValue);
        }
        this.setState({
            controlsOpen: true,
            controlValues: Object.fromEntries(controls.map(control => [control, this.getControlValue(control)])),
        });
    };

    private startLongPress = (rawValue: unknown): void => {
        this.cancelLongPress();
        this.longPressTriggered = false;
        this.longPressTimer = setTimeout(() => {
            this.longPressTimer = null;
            this.openControls(rawValue);
        }, LONG_PRESS_DELAY);
    };

    private renderControl(control: LightControl): React.JSX.Element | null {
        const id = this.getControlId(control);
        if (!id) {
            return null;
        }

        const range = this.getControlRange(control);
        const value = this.state.controlValues?.[control] ?? this.getControlValue(control);
        const label = control === 'brightness' ? Generic.t('brightness') : Generic.t('color_temperature');
        const ControlIcon = control === 'brightness' ? Brightness6 : DeviceThermostat;

        return (
            <div
                style={{
                    display: 'grid',
                    gridTemplateColumns: '24px minmax(150px, 1fr)',
                    columnGap: 12,
                    alignItems: 'center',
                }}
            >
                <ControlIcon
                    color="action"
                    aria-hidden="true"
                />
                <div>
                    <span style={{ display: 'block', fontSize: '0.75rem', lineHeight: 1.66, opacity: 0.7 }}>
                        {label}
                    </span>
                    <Slider
                        size="small"
                        min={range.min}
                        max={range.max}
                        step={range.step}
                        value={value}
                        valueLabelDisplay="auto"
                        valueLabelFormat={sliderValue => `${sliderValue}${range.unit}`}
                        aria-label={label}
                        onChange={(_event, newValue) => {
                            if (typeof newValue === 'number') {
                                this.setState({ controlValues: { ...this.state.controlValues, [control]: newValue } });
                            }
                        }}
                        onChangeCommitted={(_event, newValue) => {
                            if (!this.isEditing && typeof newValue === 'number') {
                                this.props.context.setValue(id, newValue / this.getControlScale(control));
                            }
                        }}
                    />
                </div>
            </div>
        );
    }

    private coerceConfiguredValue(
        configuredValue: string | number | boolean,
        currentValue: unknown,
    ): string | number | boolean {
        if (typeof configuredValue !== 'string') {
            return configuredValue;
        }

        if (typeof currentValue === 'number') {
            const numericValue = Number(configuredValue);
            return configuredValue.trim() !== '' && Number.isFinite(numericValue) ? numericValue : configuredValue;
        }

        if (typeof currentValue === 'boolean') {
            const normalized = configuredValue.trim().toLowerCase();
            if (normalized === 'true' || normalized === '1') {
                return true;
            }
            if (normalized === 'false' || normalized === '0') {
                return false;
            }
        }

        return configuredValue;
    }

    private isOn(value: unknown): boolean {
        const statusValue = this.state.rxData.statusValue;
        if (statusValue !== undefined && statusValue !== null && statusValue !== '') {
            return Object.is(value, this.coerceConfiguredValue(statusValue, value));
        }

        if (value === true || value === 'true') {
            return true;
        }
        if (value === false || value === 'false') {
            return false;
        }
        if (typeof value === 'number') {
            return value !== 0;
        }
        if (typeof value === 'string') {
            const normalized = value.trim().toLowerCase();
            if (normalized === '0' || normalized === 'false') {
                return false;
            }
            if (normalized === '1' || normalized === 'true') {
                return true;
            }
        }
        return Boolean(value);
    }

    private getNextValue(currentValue: unknown): boolean | number {
        const isOn = this.isOn(currentValue);
        if (typeof currentValue === 'number') {
            return isOn ? 0 : 1;
        }
        if (typeof currentValue === 'string') {
            const normalized = currentValue.trim().toLowerCase();
            if (normalized === '0' || normalized === '1') {
                return isOn ? 0 : 1;
            }
        }
        return !isOn;
    }

    private getPressValue(currentValue: unknown): boolean | number | string | undefined {
        const action = this.getAction();
        if (action === 'toggle') {
            return this.getNextValue(currentValue);
        }

        if (action === 'value') {
            const targetValue = this.state.rxData.targetValue;
            return targetValue === undefined || targetValue === null
                ? undefined
                : this.coerceConfiguredValue(targetValue, currentValue);
        }

        const turnOn = action === 'on';
        if (typeof currentValue === 'number') {
            return turnOn ? 1 : 0;
        }
        if (typeof currentValue === 'string') {
            const normalized = currentValue.trim().toLowerCase();
            if (normalized === '0' || normalized === '1') {
                return turnOn ? 1 : 0;
            }
        }
        return turnOn;
    }

    private writePressValue(currentValue: unknown): void {
        const pressValue = this.getPressValue(currentValue);
        if (!this.isEditing && pressValue !== undefined) {
            this.props.context.setValue(this.state.rxData.oid, pressValue);
        }
    }

    private getIconElement(iconName: string | undefined, isOn: boolean): React.JSX.Element {
        const MaterialIcon = getIconFromName(iconName);

        if (isBulbIcon(MaterialIcon)) {
            return (
                <LightIcon
                    bulb={MaterialIcon}
                    lit={isOn}
                />
            );
        }
        if (MaterialIcon) {
            return <MaterialIcon style={iconStyle} />;
        }

        const src = iconName || 'power';
        return (
            <Icon
                src={src}
                style={{
                    ...iconStyle,
                    color: 'currentColor',
                }}
            />
        );
    }

    renderWidgetBody(props: RxRenderWidgetProps): React.JSX.Element | null {
        super.renderWidgetBody(props);

        // The button's shadow extends beyond the widget bounds and must remain visible.
        props.style.overflow = 'visible';
        props.style.overflowX = 'visible';
        props.style.overflowY = 'visible';

        const oid = this.state.rxData.oid;
        if (!oid) {
            return null;
        }

        const rawValue = this.state.values[`${oid}.val`];
        const isOn = this.isOn(rawValue);
        const iconName = isOn ? this.state.rxData['icon-on'] : this.state.rxData['icon-off'];
        const color = (isOn ? this.state.rxData.colorOn : this.state.rxData.colorOff) || this.state.rxData.color;
        const background =
            (isOn ? this.state.rxData.backgroundOn : this.state.rxData.backgroundOff) || this.state.rxData.background;

        const isEditing = this.isEditing;
        const disabled = isEditing || this.state.rxData.readOnly === true || this.state.rxData.readOnly === 'true';
        const hasControls = !!(this.getControlId('brightness') || this.getControlId('color_temperature'));
        const isLight =
            hasControls ||
            [this.state.rxData['icon-on'], this.state.rxData['icon-off']].some(name =>
                isBulbIcon(getIconFromName(name)),
            );

        return (
            <>
                <Fab
                    ref={this.fabRef}
                    size="small"
                    className="sh-colors sh-control"
                    data-sh-active={isOn}
                    data-sh-device={isLight ? 'light' : 'switch'}
                    style={
                        {
                            '--sh-control-color': color,
                            '--sh-control-background': background,
                        } as React.CSSProperties
                    }
                    disabled={disabled}
                    onPointerDown={e => {
                        if (disabled) {
                            return;
                        }
                        e.stopPropagation();
                        if (hasControls && e.button === 0) {
                            e.currentTarget.setPointerCapture(e.pointerId);
                            this.startLongPress(rawValue);
                        }
                    }}
                    onPointerUp={this.cancelLongPress}
                    onPointerCancel={this.cancelLongPress}
                    onPointerLeave={this.cancelLongPress}
                    onContextMenu={e => {
                        if (!disabled && hasControls) {
                            e.preventDefault();
                        }
                    }}
                    onClick={e => {
                        if (disabled) {
                            return;
                        }
                        e.stopPropagation();
                        if (this.longPressTriggered) {
                            this.longPressTriggered = false;
                            return;
                        }
                        this.writePressValue(rawValue);
                    }}
                    sx={{
                        width: '100%',
                        height: '100%',
                        minWidth: 0,
                        minHeight: 0,
                        padding: 0,
                        touchAction: 'manipulation',
                        pointerEvents: isEditing ? 'none' : undefined,
                    }}
                    aria-label={isOn ? 'on' : 'off'}
                    aria-haspopup={!isEditing && hasControls ? 'dialog' : undefined}
                    aria-expanded={!isEditing && hasControls ? !!this.state.controlsOpen : undefined}
                >
                    {this.getIconElement(iconName, isOn)}
                    {this.getControlId('brightness') ? (
                        <span
                            aria-hidden="true"
                            style={{
                                position: 'absolute',
                                right: '4%',
                                bottom: '4%',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                width: '30%',
                                height: '30%',
                                minWidth: 10,
                                minHeight: 10,
                                maxWidth: 18,
                                maxHeight: 18,
                                borderRadius: '50%',
                                color: 'var(--sh-text)',
                                backgroundColor: 'var(--sh-bg)',
                                boxShadow: 'var(--sh-shadow-badge)',
                                pointerEvents: 'none',
                            }}
                        >
                            <Brightness6 style={{ width: '72%', height: '72%' }} />
                        </span>
                    ) : null}
                </Fab>
                {!isEditing ? (
                    <Popover
                        open={!!this.state.controlsOpen}
                        anchorEl={this.fabRef.current}
                        onClose={() => this.setState({ controlsOpen: false })}
                        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
                        transformOrigin={{ vertical: 'top', horizontal: 'center' }}
                        slotProps={{
                            paper: {
                                elevation: 6,
                                style: { marginTop: 8, padding: 16, minWidth: 230, borderRadius: 8 },
                                onPointerDown: (event: React.PointerEvent<HTMLElement>) => event.stopPropagation(),
                            },
                        }}
                    >
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                            {this.renderControl('brightness')}
                            {this.renderControl('color_temperature')}
                        </div>
                    </Popover>
                ) : null}
            </>
        );
    }
}
