import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';
import { WebView } from 'react-native-webview';

// 공연장 3D 시야 미리보기. 좌우로 끌면 3D가 돌고, 위아래로 끌면 화면이 스크롤된다.
export function SeatView({ url, style }: { url: string; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[styles.frame, style]}>
      <WebView source={{ uri: url }} style={styles.web} scrollEnabled={false} bounces={false} />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { alignSelf: 'center', overflow: 'hidden' },
  web: { flex: 1, backgroundColor: 'transparent' },
});
