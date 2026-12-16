import { useEffect, useMemo, useRef } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import MapView, { type EdgePadding, PROVIDER_GOOGLE, type Region } from 'react-native-maps';
import { getAppConfig } from '../../config/env';
import { t } from '../../i18n';
import { type Coordinates } from '../../state/location';
import { MIN_TOUCH_TARGET, useTheme } from '../../theme';
import { CrosshairIcon } from '../common/icons';

/** Shown when there is no location at all, so the map is never blank. */
export const CONTINENTAL_US: Region = {
  latitude: 39.5,
  longitude: -98.35,
  latitudeDelta: 28,
  longitudeDelta: 28,
};

/**
 * Map padding that keeps the bottom sheet out of the map's usable area. Google
 * draws its logo, which its terms require to stay visible, inside this padding,
 * so the logo sits just above the sheet; the camera also centers in the area
 * above it. Apple Maps doesn't support `mapPadding`, so it gets none.
 */
export function sheetPadding(isGoogle: boolean, sheetHeight: number): EdgePadding | undefined {
  return isGoogle ? { top: 0, right: 0, bottom: sheetHeight, left: 0 } : undefined;
}

const regionAround = (coords: Coordinates): Region => ({
  latitude: coords.lat,
  longitude: coords.lng,
  latitudeDelta: 0.03,
  longitudeDelta: 0.03,
});

/**
 * Full-bleed map centered on the current location (blue dot), or the last
 * region it showed, or the continental US (UX screen 2).
 */
export function HomeMap({
  coords,
  sheetHeight = 0,
}: {
  coords: Coordinates | null;
  /** Measured height of the Home sheet, kept clear of the map's logo. */
  sheetHeight?: number;
}) {
  const theme = useTheme();
  const map = useRef<MapView>(null);
  const isGoogle = getAppConfig().mapProvider === 'google';
  const provider = isGoogle ? PROVIDER_GOOGLE : undefined;
  const padding = useMemo(() => sheetPadding(isGoogle, sheetHeight), [isGoogle, sheetHeight]);

  useEffect(() => {
    if (coords) map.current?.animateToRegion(regionAround(coords), 300);
  }, [coords]);

  return (
    <>
      <MapView
        ref={map}
        provider={provider}
        style={StyleSheet.absoluteFill}
        initialRegion={coords ? regionAround(coords) : CONTINENTAL_US}
        mapPadding={padding}
        showsUserLocation={coords !== null}
        showsMyLocationButton={false}
        testID="home-map"
      />
      {coords ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('home.recenter')}
          onPress={() => map.current?.animateToRegion(regionAround(coords), 300)}
          testID="recenter"
          style={[styles.recenter, { backgroundColor: theme.colors.surface }]}
        >
          <CrosshairIcon color={theme.colors.accent} />
        </Pressable>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  recenter: {
    position: 'absolute',
    right: 16,
    bottom: '50%',
    width: MIN_TOUCH_TARGET + 4,
    height: MIN_TOUCH_TARGET + 4,
    borderRadius: (MIN_TOUCH_TARGET + 4) / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
