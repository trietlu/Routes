import { Image, StyleSheet, View } from 'react-native';
import GRAY from '../../assets/attribution/google-maps-gray.png';
import WHITE from '../../assets/attribution/google-maps-white.png';
import { t } from '../../i18n';
import { useTheme } from '../../theme';

/**
 * The Google Maps logo Google requires next to Places results shown without a
 * Google map, such as the Search suggestions list (Places API policies →
 * "Without a Google map"). Official, unmodified assets: gray on the light
 * background, white on the dark one. 98×18 pt is within the required 16–19 pt
 * height, and the padding gives the required clear space (10 pt left, right
 * and top; 5 pt bottom).
 */
export function GoogleMapsAttribution() {
  const theme = useTheme();
  return (
    <View style={styles.container}>
      <Image
        source={theme.dark ? WHITE : GRAY}
        accessible
        accessibilityRole="image"
        accessibilityLabel={t('attribution.googleMaps')}
        testID="google-maps-attribution"
        style={styles.logo}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'flex-start', paddingTop: 10, paddingBottom: 5, paddingHorizontal: 10 },
  logo: { width: 98, height: 18 },
});
