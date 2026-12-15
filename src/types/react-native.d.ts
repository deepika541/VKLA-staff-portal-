declare module 'react-native' {
  import type * as React from 'react';

  export type FlexAlignType = 'flex-start' | 'flex-end' | 'center' | 'stretch' | 'baseline';
  export type DimensionValue = number | 'auto' | `${number}%`;
  export type ColorValue = string;

  export interface ShadowStyleIOS {
    shadowColor?: ColorValue;
    shadowOffset?: { width: number; height: number };
    shadowOpacity?: number;
    shadowRadius?: number;
  }

  export interface TransformsStyle {
    transform?: Array<
      | { perspective: number }
      | { rotate: string }
      | { rotateX: string }
      | { rotateY: string }
      | { rotateZ: string }
      | { scale: number }
      | { scaleX: number }
      | { scaleY: number }
      | { translateX: number }
      | { translateY: number }
      | { skewX: string }
      | { skewY: string }
    >;
  }

  export interface FlexStyle {
    alignContent?: 'flex-start' | 'flex-end' | 'center' | 'stretch' | 'space-between' | 'space-around';
    alignItems?: FlexAlignType;
    alignSelf?: 'auto' | FlexAlignType;
    aspectRatio?: number | string;
    borderBottomWidth?: number;
    borderEndWidth?: number;
    borderLeftWidth?: number;
    borderRightWidth?: number;
    borderStartWidth?: number;
    borderTopWidth?: number;
    borderWidth?: number;
    bottom?: DimensionValue;
    columnGap?: number;
    display?: 'none' | 'flex';
    end?: DimensionValue;
    flex?: number;
    flexBasis?: DimensionValue;
    flexDirection?: 'row' | 'column' | 'row-reverse' | 'column-reverse';
    flexGrow?: number;
    flexShrink?: number;
    flexWrap?: 'wrap' | 'nowrap' | 'wrap-reverse';
    gap?: number;
    height?: DimensionValue;
    justifyContent?:
      | 'flex-start'
      | 'flex-end'
      | 'center'
      | 'space-between'
      | 'space-around'
      | 'space-evenly';
    left?: DimensionValue;
    margin?: DimensionValue;
    marginBottom?: DimensionValue;
    marginEnd?: DimensionValue;
    marginHorizontal?: DimensionValue;
    marginLeft?: DimensionValue;
    marginRight?: DimensionValue;
    marginStart?: DimensionValue;
    marginTop?: DimensionValue;
    marginVertical?: DimensionValue;
    maxHeight?: DimensionValue;
    maxWidth?: DimensionValue;
    minHeight?: DimensionValue;
    minWidth?: DimensionValue;
    overflow?: 'visible' | 'hidden' | 'scroll';
    padding?: DimensionValue;
    paddingBottom?: DimensionValue;
    paddingEnd?: DimensionValue;
    paddingHorizontal?: DimensionValue;
    paddingLeft?: DimensionValue;
    paddingRight?: DimensionValue;
    paddingStart?: DimensionValue;
    paddingTop?: DimensionValue;
    paddingVertical?: DimensionValue;
    position?: 'absolute' | 'relative' | 'fixed' | 'sticky';
    right?: DimensionValue;
    rowGap?: number;
    start?: DimensionValue;
    top?: DimensionValue;
    width?: DimensionValue;
    zIndex?: number;
  }

  export interface ViewStyle extends FlexStyle, ShadowStyleIOS, TransformsStyle {
    backfaceVisibility?: 'visible' | 'hidden';
    backgroundColor?: ColorValue;
    borderBottomColor?: ColorValue;
    borderBottomEndRadius?: number;
    borderBottomLeftRadius?: number;
    borderBottomRightRadius?: number;
    borderBottomStartRadius?: number;
    borderColor?: ColorValue;
    borderCurve?: 'circular' | 'continuous';
    borderEndColor?: ColorValue;
    borderLeftColor?: ColorValue;
    borderRadius?: number;
    borderRightColor?: ColorValue;
    borderStartColor?: ColorValue;
    borderStyle?: 'solid' | 'dotted' | 'dashed';
    borderTopColor?: ColorValue;
    borderTopEndRadius?: number;
    borderTopLeftRadius?: number;
    borderTopRightRadius?: number;
    borderTopStartRadius?: number;
    elevation?: number;
    opacity?: number;
    pointerEvents?: 'box-none' | 'none' | 'box-only' | 'auto';
  }

  export type FontVariant =
    | 'small-caps'
    | 'oldstyle-nums'
    | 'lining-nums'
    | 'tabular-nums'
    | 'proportional-nums';

  export interface TextStyle extends ViewStyle {
    color?: ColorValue;
    fontFamily?: string;
    fontSize?: number;
    fontStyle?: 'normal' | 'italic';
    fontWeight?:
      | 'normal'
      | 'bold'
      | '100'
      | '200'
      | '300'
      | '400'
      | '500'
      | '600'
      | '700'
      | '800'
      | '900';
    fontVariant?: FontVariant[];
    letterSpacing?: number;
    lineHeight?: number;
    textAlign?: 'auto' | 'left' | 'right' | 'center' | 'justify';
    textAlignVertical?: 'auto' | 'top' | 'bottom' | 'center';
    textDecorationColor?: ColorValue;
    textDecorationLine?: 'none' | 'underline' | 'line-through' | 'underline line-through';
    textDecorationStyle?: 'solid' | 'double' | 'dotted' | 'dashed';
    textTransform?: 'none' | 'capitalize' | 'uppercase' | 'lowercase';
    userSelect?: 'auto' | 'text' | 'none' | 'contain' | 'all';
    includeFontPadding?: boolean;
  }

  export interface ImageStyle extends FlexStyle, ShadowStyleIOS, TransformsStyle {
    backfaceVisibility?: 'visible' | 'hidden';
    backgroundColor?: ColorValue;
    borderBottomLeftRadius?: number;
    borderBottomRightRadius?: number;
    borderColor?: ColorValue;
    borderRadius?: number;
    borderTopLeftRadius?: number;
    borderTopRightRadius?: number;
    borderWidth?: number;
    opacity?: number;
    overlayColor?: ColorValue;
    resizeMode?: 'cover' | 'contain' | 'stretch' | 'repeat' | 'center';
    tintColor?: ColorValue;
  }

  export type StyleProp<T> =
    | T
    | false
    | null
    | undefined
    | { readonly [key: string]: unknown }
    | Array<StyleProp<T>>;

  export interface AccessibilityProps {
    accessible?: boolean;
    accessibilityLabel?: string;
    accessibilityHint?: string;
    accessibilityRole?:
      | 'none'
      | 'button'
      | 'link'
      | 'search'
      | 'image'
      | 'keyboardkey'
      | 'text'
      | 'adjustable'
      | 'imagebutton'
      | 'header'
      | 'summary'
      | 'alert'
      | 'checkbox'
      | 'combobox'
      | 'menu'
      | 'menubar'
      | 'menuitem'
      | 'progressbar'
      | 'radio'
      | 'radiogroup'
      | 'scrollbar'
      | 'spinbutton'
      | 'switch'
      | 'tab'
      | 'tablist'
      | 'timer'
      | 'toolbar';
    accessibilityState?: {
      disabled?: boolean;
      selected?: boolean;
      checked?: boolean | 'mixed';
      busy?: boolean;
      expanded?: boolean;
    };
  }

  export interface ViewProps extends AccessibilityProps {
    children?: React.ReactNode;
    style?: StyleProp<ViewStyle>;
    nativeID?: string;
    testID?: string;
    pointerEvents?: 'box-none' | 'none' | 'box-only' | 'auto';
    onLayout?: (event: {
      nativeEvent: { layout: { x: number; y: number; width: number; height: number } };
    }) => void;
    [key: string]: unknown;
  }

  export interface TextProps extends AccessibilityProps {
    children?: React.ReactNode;
    style?: StyleProp<TextStyle>;
    numberOfLines?: number;
    ellipsizeMode?: 'head' | 'middle' | 'tail' | 'clip';
    selectable?: boolean;
    onPress?: () => void;
    nativeID?: string;
    testID?: string;
    [key: string]: unknown;
  }

  export interface PressableStateCallbackType {
    pressed: boolean;
    hovered?: boolean;
    focused?: boolean;
  }

  export interface PressableProps extends AccessibilityProps {
    children?: React.ReactNode | ((state: PressableStateCallbackType) => React.ReactNode);
    style?:
      | StyleProp<ViewStyle>
      | ((state: PressableStateCallbackType) => StyleProp<ViewStyle>);
    onPress?: () => void;
    onPressIn?: () => void;
    onPressOut?: () => void;
    onLongPress?: () => void;
    disabled?: boolean;
    hitSlop?: number | { top?: number; left?: number; bottom?: number; right?: number };
    nativeID?: string;
    testID?: string;
    [key: string]: unknown;
  }

  export interface TouchableOpacityProps extends AccessibilityProps {
    children?: React.ReactNode;
    style?: StyleProp<ViewStyle>;
    onPress?: () => void;
    activeOpacity?: number;
    disabled?: boolean;
    nativeID?: string;
    testID?: string;
    [key: string]: unknown;
  }

  export interface ScrollViewProps extends ViewProps {
    horizontal?: boolean;
    contentContainerStyle?: StyleProp<ViewStyle>;
    showsVerticalScrollIndicator?: boolean;
    showsHorizontalScrollIndicator?: boolean;
    keyboardShouldPersistTaps?: 'always' | 'never' | 'handled';
    stickyHeaderIndices?: number[];
  }

  export interface TextInputProps extends AccessibilityProps {
    value?: string;
    defaultValue?: string;
    placeholder?: string;
    placeholderTextColor?: ColorValue;
    onChangeText?: (text: string) => void;
    onFocus?: () => void;
    onBlur?: () => void;
    onSubmitEditing?: () => void;
    secureTextEntry?: boolean;
    multiline?: boolean;
    numberOfLines?: number;
    editable?: boolean;
    keyboardType?:
      | 'default'
      | 'number-pad'
      | 'decimal-pad'
      | 'numeric'
      | 'email-address'
      | 'phone-pad'
      | 'url';
    returnKeyType?: 'done' | 'go' | 'next' | 'search' | 'send';
    autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
    autoCorrect?: boolean;
    maxLength?: number;
    style?: StyleProp<TextStyle>;
    nativeID?: string;
    testID?: string;
    [key: string]: unknown;
  }

  export interface ImageSourcePropTypeObj {
    uri: string;
    width?: number;
    height?: number;
  }
  export type ImageSourcePropType = number | ImageSourcePropTypeObj | ImageSourcePropTypeObj[];

  export interface ImageProps extends AccessibilityProps {
    source: ImageSourcePropType;
    style?: StyleProp<ImageStyle>;
    resizeMode?: 'cover' | 'contain' | 'stretch' | 'repeat' | 'center';
    onError?: () => void;
    onLoad?: () => void;
    alt?: string;
    nativeID?: string;
    testID?: string;
  }

  export interface ModalProps {
    visible?: boolean;
    transparent?: boolean;
    animationType?: 'none' | 'slide' | 'fade';
    onRequestClose?: () => void;
    children?: React.ReactNode;
    statusBarTranslucent?: boolean;
  }

  export interface SwitchProps extends AccessibilityProps {
    value?: boolean;
    onValueChange?: (value: boolean) => void;
    disabled?: boolean;
    trackColor?: { false?: ColorValue; true?: ColorValue };
    thumbColor?: ColorValue;
    style?: StyleProp<ViewStyle>;
  }

  export interface ActivityIndicatorProps extends ViewProps {
    animating?: boolean;
    color?: ColorValue;
    size?: 'small' | 'large' | number;
  }

  export const View: React.ComponentType<ViewProps>;
  export const SafeAreaView: React.ComponentType<ViewProps>;
  export const Text: React.ComponentType<TextProps>;
  export const Pressable: React.ComponentType<PressableProps>;
  export const TouchableOpacity: React.ComponentType<TouchableOpacityProps>;
  export const ScrollView: React.ComponentType<ScrollViewProps>;
  export const TextInput: React.ComponentType<TextInputProps>;
  export const Image: React.ComponentType<ImageProps>;
  export const Modal: React.ComponentType<ModalProps>;
  export const Switch: React.ComponentType<SwitchProps>;
  export const ActivityIndicator: React.ComponentType<ActivityIndicatorProps>;

  export function useWindowDimensions(): {
    width: number;
    height: number;
    scale: number;
    fontScale: number;
  };

  export const Platform: {
    OS: 'ios' | 'android' | 'web' | 'windows' | 'macos';
    Version: number | string;
    select: <T>(specifics: { [platform: string]: T; default?: T }) => T;
  };

  export const Linking: {
    openURL: (url: string) => Promise<unknown>;
    canOpenURL: (url: string) => Promise<boolean>;
  };

  export const AppRegistry: {
    registerComponent: (appKey: string, componentProvider: () => React.ComponentType<object>) => void;
    runApplication: (appKey: string, appParameters: { rootTag: HTMLElement | null; initialProps?: object }) => void;
  };

  type NamedStyles<T> = { [P in keyof T]: ViewStyle | TextStyle | ImageStyle };
  export const StyleSheet: {
    create: <T extends NamedStyles<T> | NamedStyles<Record<string, unknown>>>(styles: T) => T;
    flatten: <T>(style?: StyleProp<T>) => T;
    hairlineWidth: number;
    absoluteFillObject: {
      position: 'absolute';
      left: 0;
      right: 0;
      top: 0;
      bottom: 0;
    };
  };

  export const Easing: {
    linear: (t: number) => number;
    ease: (t: number) => number;
    inOut: (easing: (t: number) => number) => (t: number) => number;
  };

  export namespace Animated {
    export class Value {
      constructor(value: number);
      setValue(value: number): void;
      interpolate(config: { inputRange: number[]; outputRange: Array<number | string> }): unknown;
    }

    export interface CompositeAnimation {
      start: (callback?: (result: { finished: boolean }) => void) => void;
      stop: () => void;
    }

    export function timing(
      value: Value,
      config: {
        toValue: number;
        duration?: number;
        easing?: (t: number) => number;
        useNativeDriver?: boolean;
      },
    ): CompositeAnimation;

    export function loop(animation: CompositeAnimation): CompositeAnimation;
    export function sequence(animations: CompositeAnimation[]): CompositeAnimation;
    export function parallel(animations: CompositeAnimation[]): CompositeAnimation;

    export const View: React.ComponentType<
      ViewProps & { style?: StyleProp<ViewStyle | Record<string, unknown>> }
    >;
    export const Text: React.ComponentType<
      TextProps & { style?: StyleProp<TextStyle | Record<string, unknown>> }
    >;
  }
}
