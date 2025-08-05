// components/MoreListItem.tsx

import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { Link } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

type IconName = keyof typeof Ionicons.glyphMap | keyof typeof MaterialIcons.glyphMap;

interface MoreListItemProps {
  icon: IconName;
  iconSet?: 'Ionicons' | 'MaterialIcons';
  title: string;
  description: string;
  href: string;
}

const MoreListItem: React.FC<MoreListItemProps> = ({ icon, iconSet = 'Ionicons', title, description, href }) => {
  const IconComponent = iconSet === 'MaterialIcons' ? MaterialIcons : Ionicons;

  return (
    <Link href={href as any} asChild>
      <TouchableOpacity style={styles.container}>
        <IconComponent name={icon as any} size={24} color="#000000ff" style={styles.icon} />
        <View style={styles.textContainer}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.description}>{description}</Text>
        </View>
      </TouchableOpacity>
    </Link>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#ffffffff',
    borderWidth: 1,
    borderColor: '#4CAF50',
    borderRadius: 15,
    padding: 20,
    marginBottom: 15,
  },
  icon: {
    marginRight: 20,
    marginTop: 5,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000000ff',
    marginBottom: 5,
  },
  description: {
    fontSize: 15,
    color: '#555',
    lineHeight: 22,
  },
});

export default MoreListItem;