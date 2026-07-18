import React, { useContext } from 'react';
import { View, Text, StyleSheet, FlatList, Image, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { WishlistContext } from '../../context/WishlistContext';
import { CartContext } from '../../context/CartContext';
import { COLORS, SIZES, SHADOWS } from '../../constants/theme';

export default function Wishlist() {
  const { wishlistItems, removeFromWishlist } = useContext(WishlistContext);
  const { addToCart } = useContext(CartContext);
  const router = useRouter();

  const renderItem = ({ item }: { item: any }) => (
    <View style={styles.wishlistItem}>
      <Image source={{ uri: item.image }} style={styles.itemImage} />
      <View style={styles.itemDetails}>
        <Text style={styles.itemName} numberOfLines={1}>{item.name}</Text>
        <Text style={styles.itemPrice}>${item.price.toFixed(2)}</Text>
        
        <View style={styles.actionRow}>
          <TouchableOpacity 
            style={styles.addBtn} 
            onPress={() => addToCart({ ...item, qty: 1 })}
          >
            <Text style={styles.addBtnText}>Add to Cart</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.removeBtn} 
            onPress={() => removeFromWishlist(item._id)}
          >
            <Text style={styles.removeBtnText}>Remove</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backBtnText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Wishlist</Text>
      </View>

      {wishlistItems.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>🤍</Text>
          <Text style={styles.emptyText}>Your wishlist is empty.</Text>
          <TouchableOpacity style={styles.shopBtn} onPress={() => router.push('/(customer)/dashboard')}>
            <Text style={styles.shopBtnText}>Browse Products</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={wishlistItems}
          keyExtractor={(item) => item._id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SIZES.large,
    paddingTop: 60, // Safe area
    paddingBottom: SIZES.medium,
    backgroundColor: COLORS.surface,
    ...SHADOWS.light,
  },
  backBtn: {
    padding: SIZES.small,
    marginRight: SIZES.small,
  },
  backBtnText: {
    fontSize: 24,
    color: COLORS.primary,
  },
  headerTitle: {
    fontSize: SIZES.large,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  listContainer: {
    padding: SIZES.large,
  },
  wishlistItem: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    padding: SIZES.medium,
    borderRadius: SIZES.radius,
    marginBottom: SIZES.medium,
    alignItems: 'center',
    ...SHADOWS.light,
  },
  itemImage: {
    width: 80,
    height: 80,
    borderRadius: SIZES.base,
    resizeMode: 'cover',
  },
  itemDetails: {
    flex: 1,
    marginLeft: SIZES.medium,
  },
  itemName: {
    fontSize: SIZES.font,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: 4,
  },
  itemPrice: {
    fontSize: SIZES.medium,
    fontWeight: '800',
    color: COLORS.accentDark,
    marginBottom: SIZES.small,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  addBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SIZES.medium,
    paddingVertical: 8,
    borderRadius: SIZES.radius,
    marginRight: SIZES.small,
    flex: 1,
    alignItems: 'center',
  },
  addBtnText: {
    color: COLORS.surface,
    fontWeight: 'bold',
    fontSize: SIZES.font - 2,
  },
  removeBtn: {
    paddingHorizontal: SIZES.medium,
    paddingVertical: 8,
    borderRadius: SIZES.radius,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  removeBtnText: {
    color: COLORS.textLight,
    fontWeight: 'bold',
    fontSize: SIZES.font - 2,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyIcon: {
    fontSize: 60,
    marginBottom: SIZES.medium,
  },
  emptyText: {
    fontSize: SIZES.large,
    color: COLORS.textLight,
    marginBottom: SIZES.extraLarge,
  },
  shopBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SIZES.extraLarge,
    paddingVertical: SIZES.medium,
    borderRadius: SIZES.radius,
  },
  shopBtnText: {
    color: COLORS.surface,
    fontWeight: 'bold',
    fontSize: SIZES.font,
  },
});
