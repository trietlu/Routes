import * as ReactNative from 'react-native';
import { render, screen } from '@testing-library/react-native';
import { rankRoutes } from '@routes/routing-core';
import { HomeMap } from '../features/home/HomeMap';
import { ResultsMap, SHEET_MARGIN } from '../features/results/ResultsMap';
import { mapMethods } from './mocks/react-native-maps';
import { DARK } from '../theme';
import { fixtureRoutes } from './fixtures';

let mockMapProvider: 'default' | 'google' = 'default';
jest.mock('../config/env', () => ({
  getAppConfig: () => ({
    proxyUrl: 'http://localhost:8080',
    appEnv: 'test',
    mapProvider: mockMapProvider,
  }),
}));

const options = rankRoutes(fixtureRoutes('fixture-union-station'), 'fastest').options;
const props = {
  start: { lat: 39.7392, lng: -104.9903 },
  destination: { placeId: 'fixture-union-station', lat: 39.8255, lng: -104.906 },
  options,
  selected: 'A' as const,
  mode: 'fastest' as const,
  onSelect: jest.fn(),
  sheetHeight: 300,
};

afterEach(() => {
  jest.restoreAllMocks();
  mockMapProvider = 'default';
});

describe('ResultsMap', () => {
  it('works with MAP_PROVIDER=default (Apple Maps) and google', async () => {
    await render(<ResultsMap {...props} />);
    expect(screen.getByTestId('results-map').props.provider).toBeUndefined();
    mockMapProvider = 'google';
    await render(<ResultsMap {...props} />);
    expect(screen.getByTestId('results-map').props.provider).toBe('google');
  });

  it('uses the dark-mode route colors in dark mode', async () => {
    jest.spyOn(ReactNative, 'useColorScheme').mockReturnValue('dark');
    await render(<ResultsMap {...props} />);
    expect(
      screen.getByTestId('route-line-A', { includeHiddenElements: true }).props.strokeColor,
    ).toBe(DARK.routeA);
    expect(
      screen.getByTestId('route-line-B', { includeHiddenElements: true }).props.strokeColor,
    ).toBe(`${DARK.routeB}99`);
  });

  it('with Google, pads the map by the sheet height so the Google logo stays above the sheet', async () => {
    mockMapProvider = 'google';
    mapMethods.fitToCoordinates.mockClear();
    await render(<ResultsMap {...props} />);
    expect(screen.getByTestId('results-map').props.mapPadding).toEqual({
      top: 0,
      right: 0,
      bottom: 300,
      left: 0,
    });
    // Google fits inside the padding, so the fit adds only the margin.
    const [, options] = mapMethods.fitToCoordinates.mock.calls.at(-1) as [
      unknown,
      { edgePadding: { bottom: number } },
    ];
    expect(options.edgePadding.bottom).toBe(SHEET_MARGIN);
  });

  it('with Apple Maps, sets no map padding and fits above the sheet itself', async () => {
    mapMethods.fitToCoordinates.mockClear();
    await render(<ResultsMap {...props} />);
    expect(screen.getByTestId('results-map').props.mapPadding).toBeUndefined();
    const [, options] = mapMethods.fitToCoordinates.mock.calls.at(-1) as [
      unknown,
      { edgePadding: { bottom: number } },
    ];
    expect(options.edgePadding.bottom).toBe(300 + SHEET_MARGIN);
  });

  it('with no routes yet, shows only the pins and does not move the camera', async () => {
    await render(<ResultsMap {...props} options={[]} />);
    expect(screen.queryAllByTestId(/^route-line-/, { includeHiddenElements: true })).toHaveLength(
      0,
    );
    expect(screen.getByTestId('pin-start', { includeHiddenElements: true })).toBeTruthy();
  });
});

describe('HomeMap', () => {
  it('with Google, pads the map by the Home sheet height so the Google logo stays above it', async () => {
    mockMapProvider = 'google';
    await render(<HomeMap coords={{ lat: 39.7392, lng: -104.9903 }} sheetHeight={280} />);
    expect(screen.getByTestId('home-map').props.mapPadding).toEqual({
      top: 0,
      right: 0,
      bottom: 280,
      left: 0,
    });
  });

  it('with Apple Maps, sets no map padding', async () => {
    await render(<HomeMap coords={null} sheetHeight={280} />);
    expect(screen.getByTestId('home-map').props.mapPadding).toBeUndefined();
  });
});
