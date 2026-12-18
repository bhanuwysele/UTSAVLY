import { StyleSheet, Text, View } from 'react-native';

export default function IndexScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>UTSAVLY</Text>
      <Text style={styles.subtitle}>Mobile Application Shell — Ready for Development</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF7F5',
    padding: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#762C40',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    color: '#2C161D',
    textAlign: 'center',
  },
});
