import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

// 웹 미리보기용: react-native-webview 는 웹에서 동작하지 않아서 iframe 으로 같은 화면을 보여준다.
export function SeatView({ url, style }: { url: string; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[styles.frame, style]}>
      <iframe src={url} title="3D 시야 미리보기" style={{ border: 0, width: '100%', height: '100%' }} />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { alignSelf: 'center', overflow: 'hidden' },
});
