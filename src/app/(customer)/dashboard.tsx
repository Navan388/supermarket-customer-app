import React, { useState, useContext, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, FlatList, ActivityIndicator, TextInput } from 'react-native';
import { useRouter } from 'expo-router';
import axios from 'axios';
import { AuthContext, API_URL } from '../../context/AuthContext';
import { CartContext } from '../../context/CartContext';
import { WishlistContext } from '../../context/WishlistContext';
import { COLORS, SIZES, SHADOWS } from '../../constants/theme';

const BRANCHES = ['Kochi', 'Thiruvananthapuram', 'Kozhikode'];

const CATEGORIES = [
  { id: '0', name: 'All', icon: '🛍️' },
  { id: '1', name: 'Fresh Produce', icon: '🍎' },
  { id: '2', name: 'Dairy & Eggs', icon: '🥛' },
  { id: '3', name: 'Meat', icon: '🥩' },
  { id: '4', name: 'Bakery', icon: '🥐' },
  { id: '5', name: 'Grains', icon: '🍚' },
  { id: '6', name: 'Snacks', icon: '🥨' },
  { id: '7', name: 'Beverages', icon: '🥤' },
  { id: '8', name: 'Frozen Foods', icon: '🧊' },
  { id: '9', name: 'Household', icon: '🧻' },
  { id: '10', name: 'Grooming', icon: '🧴' },
  { id: '11', name: 'Baby Care', icon: '🍼' },
  { id: '12', name: 'Pet Supplies', icon: '🐕' },
];

interface Product {
  _id: string;
  name: string;
  image: string;
  servings: string;
  rating: number;
  price: number;
}

export default function CustomerDashboard() {
  const { user } = useContext(AuthContext);
  const { selectedBranch, setSelectedBranch, cartItems, addToCart } = useContext(CartContext);
  const { wishlistItems, addToWishlist, removeFromWishlist } = useContext(WishlistContext);
  const router = useRouter();
  const [showDropdown, setShowDropdown] = useState(false);
  const [activeCategory, setActiveCategory] = useState(CATEGORIES[0].name);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [inputValue, setInputValue] = useState('');

  useEffect(() => {
    fetchProducts(activeCategory);
    setSearchQuery('');
    setInputValue('');
  }, [activeCategory]);

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      setSearchQuery(inputValue);
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [inputValue]);

  const fetchProducts = async (categoryName: string) => {
    setLoading(true);
    try {
      const url = categoryName === 'All' 
        ? `${API_URL}/products` 
        : `${API_URL}/products/category/${categoryName}`;
      const { data } = await axios.get(url);
      setProducts(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const renderProduct = ({ item }: { item: Product }) => {
    const isSaved = wishlistItems.some((wItem: Product) => wItem._id === item._id);

    return (
      <TouchableOpacity 
        style={styles.productCard}
        onPress={() => router.push(`/(customer)/product/${item._id}` as any)}
      >
        <Image source={{ uri: item.image }} style={styles.productImage} />
        <View style={styles.productInfo}>
          <Text style={styles.productName} numberOfLines={1}>{item.name}</Text>
          <Text style={styles.productServings}>Per Servings: {item.servings}</Text>
          <View style={styles.ratingRow}>
            <Text style={styles.ratingText}>⭐ {item.rating.toFixed(1)}</Text>
          </View>
          <Text style={styles.productPrice}>${item.price.toFixed(2)}</Text>
          
          <View style={styles.actionRow}>
            <TouchableOpacity 
              style={styles.addBtn} 
              onPress={() => addToCart({ ...item, qty: 1 })}
            >
              <Text style={styles.addBtnText}>Add</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.saveBtn} 
              onPress={() => isSaved ? removeFromWishlist(item._id) : addToWishlist(item)}
            >
              <Text style={styles.saveBtnIcon}>{isSaved ? '❤️' : '🤍'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const filteredProducts = products.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()));

  const renderHeader = () => (
    <View style={styles.scrollContent}>
      {/* Branch Selection */}
      <View style={styles.branchContainer}>
        <TouchableOpacity 
          style={styles.dropdownToggle} 
          onPress={() => setShowDropdown(!showDropdown)}
        >
          <Text style={styles.dropdownText}>Select Branch: {selectedBranch}</Text>
          <Text style={styles.dropdownIcon}>{showDropdown ? '▲' : '▼'}</Text>
        </TouchableOpacity>

        {showDropdown && (
          <View style={styles.dropdownList}>
            {BRANCHES.map((branch) => (
              <TouchableOpacity 
                key={branch} 
                style={styles.dropdownItem}
                onPress={() => {
                  setSelectedBranch(branch);
                  setShowDropdown(false);
                }}
              >
                <Text style={styles.dropdownItemText}>{branch}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

      {/* Branch Details */}
      <View style={styles.branchDetailsCard}>
        <Text style={styles.branchTitle}>A-Z Supermarket - {selectedBranch}</Text>
        <Text style={styles.branchSubtitle}>⭐ Average Product Rating: 4.8</Text>
        <View style={styles.deliveryBadge}>
          <Text style={styles.deliveryBadgeText}>Free delivery above $30</Text>
        </View>
      </View>

      {/* In Your Cart */}
      {cartItems.length > 0 && (
        <View style={styles.cartPreviewSection}>
          <View style={styles.cartPreviewHeader}>
            <Text style={styles.sectionTitle}>In Your Cart</Text>
            <TouchableOpacity onPress={() => router.push('/(customer)/cart' as any)}>
              <Text style={styles.viewCartText}>View Cart</Text>
            </TouchableOpacity>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.cartPreviewContainer}>
            {cartItems.map((item: any) => (
              <View key={item._id} style={styles.cartPreviewItem}>
                <Image source={{ uri: item.image }} style={styles.cartPreviewImage} />
                <View style={styles.cartPreviewBadge}>
                  <Text style={styles.cartPreviewBadgeText}>{item.qty}</Text>
                </View>
              </View>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Categories Tabs */}
      <Text style={styles.sectionTitle}>Shop by Category</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoriesTabContainer}>
        {CATEGORIES.map((cat) => {
          const isActive = activeCategory === cat.name;
          return (
            <TouchableOpacity 
              key={cat.id} 
              style={[styles.categoryTab, isActive && styles.categoryTabActive]}
              onPress={() => setActiveCategory(cat.name)}
            >
              <Text style={styles.categoryTabIcon}>{cat.icon}</Text>
              <Text style={[styles.categoryTabText, isActive && styles.categoryTabTextActive]}>{cat.name}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          placeholder={`Search in ${activeCategory}...`}
          placeholderTextColor={COLORS.textLight}
          value={inputValue}
          onChangeText={setInputValue}
        />
      </View>

      {/* Loading Indicator */}
      {loading && (
        <ActivityIndicator size="large" color={COLORS.accent} style={{ marginTop: 20 }} />
      )}
      
      {/* Empty State */}
      {!loading && filteredProducts.length === 0 && (
        <Text style={styles.noProductsText}>No products found.</Text>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.greetingContainer}>
          <Text style={styles.greetingText}>Hello,</Text>
          <Text style={styles.userName}>{user?.fullName || 'Customer'}!</Text>
        </View>
        <View style={styles.headerIcons}>
          <TouchableOpacity onPress={() => router.push('/(customer)/wishlist' as any)} style={styles.iconBtn}>
            <Text style={styles.iconText}>❤️</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => router.push('/(customer)/cart' as any)} style={styles.iconBtn}>
            <Text style={styles.iconText}>🛒</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => router.push('/(customer)/notifications' as any)} style={styles.iconBtn}>
            <Text style={styles.iconText}>🔔</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => router.push('/(customer)/profile' as any)} style={styles.iconBtn}>
            <Text style={styles.iconText}>👤</Text>
          </TouchableOpacity>
        </View>
      </View>

      <FlatList
        data={loading ? [] : filteredProducts}
        keyExtractor={(item) => item._id}
        renderItem={renderProduct}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={renderHeader}
      />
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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SIZES.large,
    paddingTop: 60, // Safe area for iOS/Android
    paddingBottom: SIZES.medium,
    backgroundColor: COLORS.surface,
    ...SHADOWS.light,
  },
  greetingContainer: {
    flex: 1,
  },
  greetingText: {
    fontSize: SIZES.font,
    color: COLORS.textLight,
  },
  userName: {
    fontSize: SIZES.large,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  headerIcons: {
    flexDirection: 'row',
  },
  iconBtn: {
    marginLeft: SIZES.small,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.light,
  },
  iconText: {
    fontSize: 20,
  },
  scrollContent: {
    paddingHorizontal: SIZES.large,
    paddingTop: SIZES.large,
  },
  listContainer: {
    paddingBottom: SIZES.extraLarge,
  },
  branchContainer: {
    marginBottom: SIZES.medium,
    zIndex: 10,
  },
  dropdownToggle: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surface,
    padding: SIZES.medium,
    borderRadius: SIZES.radius,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  dropdownText: {
    fontSize: SIZES.font,
    color: COLORS.primary,
    fontWeight: '600',
  },
  dropdownIcon: {
    color: COLORS.textLight,
  },
  dropdownList: {
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius,
    marginTop: 4,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.medium,
  },
  dropdownItem: {
    padding: SIZES.medium,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  dropdownItemText: {
    fontSize: SIZES.font,
    color: COLORS.text,
  },
  branchDetailsCard: {
    backgroundColor: COLORS.surface,
    padding: SIZES.large,
    borderRadius: SIZES.radius,
    marginBottom: SIZES.extraLarge,
    ...SHADOWS.medium,
    alignItems: 'center',
  },
  branchTitle: {
    fontSize: SIZES.large,
    fontWeight: '800',
    color: COLORS.primary,
    marginBottom: 8,
  },
  branchSubtitle: {
    fontSize: SIZES.font,
    color: COLORS.textLight,
    marginBottom: SIZES.medium,
  },
  deliveryBadge: {
    backgroundColor: COLORS.accent + '20', // 20% opacity
    paddingHorizontal: SIZES.medium,
    paddingVertical: SIZES.small,
    borderRadius: SIZES.radius,
  },
  deliveryBadgeText: {
    color: COLORS.accentDark,
    fontWeight: 'bold',
    fontSize: SIZES.font,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: SIZES.medium,
  },
  cartPreviewSection: {
    marginBottom: SIZES.extraLarge,
  },
  cartPreviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  viewCartText: {
    color: COLORS.accent,
    fontWeight: 'bold',
    fontSize: SIZES.font,
  },
  cartPreviewContainer: {
    flexDirection: 'row',
  },
  cartPreviewItem: {
    marginRight: SIZES.medium,
    position: 'relative',
  },
  cartPreviewImage: {
    width: 60,
    height: 60,
    borderRadius: SIZES.radius,
    backgroundColor: COLORS.surface,
  },
  cartPreviewBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: COLORS.accent,
    borderRadius: 10,
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.surface,
  },
  cartPreviewBadgeText: {
    color: COLORS.surface,
    fontSize: 10,
    fontWeight: 'bold',
  },
  categoriesTabContainer: {
    flexDirection: 'row',
    marginBottom: SIZES.large,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius,
    paddingHorizontal: SIZES.medium,
    marginBottom: SIZES.large,
    borderWidth: 1,
    borderColor: COLORS.border,
    height: 50,
  },
  searchIcon: {
    fontSize: 16,
    marginRight: SIZES.small,
  },
  searchInput: {
    flex: 1,
    fontSize: SIZES.font,
    color: COLORS.text,
  },
  categoryTab: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    paddingHorizontal: SIZES.medium,
    paddingVertical: SIZES.small,
    borderRadius: SIZES.radius,
    marginRight: SIZES.small,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  categoryTabActive: {
    backgroundColor: COLORS.accent,
    borderColor: COLORS.accent,
  },
  categoryTabIcon: {
    fontSize: 16,
    marginRight: 6,
  },
  categoryTabText: {
    fontSize: SIZES.font,
    fontWeight: '600',
    color: COLORS.text,
  },
  categoryTabTextActive: {
    color: COLORS.surface,
  },
  row: {
    justifyContent: 'space-between',
    paddingHorizontal: SIZES.large,
  },
  productCard: {
    width: '48%',
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius,
    marginBottom: SIZES.medium,
    overflow: 'hidden',
    ...SHADOWS.medium,
  },
  productImage: {
    width: '100%',
    height: 120,
    resizeMode: 'cover',
  },
  productInfo: {
    padding: SIZES.small,
  },
  productName: {
    fontSize: SIZES.font,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: 4,
  },
  productServings: {
    fontSize: SIZES.font - 1,
    color: COLORS.primary,
    fontFamily: 'serif',
    fontStyle: 'italic',
    marginBottom: 6,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  ratingText: {
    fontSize: SIZES.font - 2,
    color: COLORS.textLight,
  },
  productPrice: {
    fontSize: SIZES.medium,
    fontWeight: '800',
    color: COLORS.accentDark,
  },
  noProductsText: {
    textAlign: 'center',
    marginTop: 20,
    marginBottom: 20,
    fontSize: SIZES.font,
    color: COLORS.textLight,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: SIZES.small,
  },
  addBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SIZES.medium,
    paddingVertical: 6,
    borderRadius: SIZES.radius,
    flex: 1,
    alignItems: 'center',
    marginRight: 8,
  },
  addBtnText: {
    color: COLORS.surface,
    fontWeight: 'bold',
    fontSize: SIZES.font - 2,
  },
  saveBtn: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 4,
    borderRadius: SIZES.radius,
    justifyContent: 'center',
    alignItems: 'center',
    width: 32,
    height: 32,
  },
  saveBtnIcon: {
    fontSize: 14,
  },
});
