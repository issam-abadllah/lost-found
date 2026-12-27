import { StyleSheet, Text, View } from 'react-native';

type Props = {
  title: string;
  place: string;
};

export default function ItemCard({ title, place }: Props) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.place}>{place}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: '#d5e3ea',
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0f172a',
  },
  place: {
    marginTop: 6,
    color: '#64748b',
  },
});
