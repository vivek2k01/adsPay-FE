import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useApp, useTheme } from '../context/AppContext';
import AutoBanner from '../components/AutoBanner';
import { radius, spacing } from '../constants/theme';

export default function EditProfileScreen({ navigation }) {
  const { user, editProfileBanners, updateUserProfile, showModal } = useApp();
  const { colors, type } = useTheme();
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [upiId, setUpiId] = useState(user?.upiId || '');
  const [saving, setSaving] = useState(false);

  const onSave = async () => {
    if (!name.trim() || !email.trim()) {
      showModal({
        title: 'Validation',
        message: 'Name and email cannot be empty.',
        tone: 'danger',
      });
      return;
    }

    setSaving(true);
    try {
      await updateUserProfile({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        upiId: upiId.trim(),
      });
      showModal({
        title: 'Profile Updated',
        message: 'Your account details have been saved.',
        tone: 'success',
        onConfirm: () => navigation.goBack(),
      });
    } catch (err) {
      showModal({
        title: 'Update Failed',
        message: err.message,
        tone: 'danger',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <LinearGradient
        colors={[colors.topGlow, colors.bg]}
        style={styles.topGlow}
        pointerEvents="none"
      />
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.bannerWrap}>
          <AutoBanner screenKey="edit_profile" height={124} />
        </View>

        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.glassBorder },
          ]}
        >
          <Text style={[type.caption, styles.label]}>Full Name</Text>
          <View
            style={[
              styles.inputWrap,
              { backgroundColor: colors.bg, borderColor: colors.border },
            ]}
          >
            <Ionicons name="person-outline" size={17} color={colors.primary} style={styles.icon} />
            <TextInput
              style={[styles.input, { color: colors.textPrimary }]}
              value={name}
              onChangeText={setName}
              placeholder="Your name"
              placeholderTextColor={colors.textMuted}
            />
          </View>

          <Text style={[type.caption, styles.label]}>Email Address</Text>
          <View
            style={[
              styles.inputWrap,
              { backgroundColor: colors.bg, borderColor: colors.border },
            ]}
          >
            <Ionicons name="mail-outline" size={17} color={colors.primary} style={styles.icon} />
            <TextInput
              style={[styles.input, { color: colors.textPrimary }]}
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              placeholder="email@example.com"
              placeholderTextColor={colors.textMuted}
            />
          </View>

          <Text style={[type.caption, styles.label]}>Phone Number</Text>
          <View
            style={[
              styles.inputWrap,
              { backgroundColor: colors.bg, borderColor: colors.border },
            ]}
          >
            <Ionicons name="call-outline" size={17} color={colors.primary} style={styles.icon} />
            <TextInput
              style={[styles.input, { color: colors.textPrimary }]}
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              placeholder="+91 98765 43210"
              placeholderTextColor={colors.textMuted}
            />
          </View>

          <Text style={[type.caption, styles.label]}>Default UPI ID</Text>
          <View
            style={[
              styles.inputWrap,
              { backgroundColor: colors.bg, borderColor: colors.border },
            ]}
          >
            <Ionicons name="at-outline" size={17} color={colors.primary} style={styles.icon} />
            <TextInput
              style={[styles.input, { color: colors.textPrimary }]}
              value={upiId}
              onChangeText={setUpiId}
              autoCapitalize="none"
              placeholder="name@okaxis"
              placeholderTextColor={colors.textMuted}
            />
          </View>

          <TouchableOpacity
            style={[styles.saveBtn, { backgroundColor: colors.teal }]}
            activeOpacity={0.85}
            onPress={onSave}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator color={colors.onAccent} />
            ) : (
              <Text style={[styles.saveText, { color: colors.onAccent }]}>Save Changes</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  topGlow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 180,
  },
  content: { padding: spacing.md, paddingBottom: spacing.xxl },
  bannerWrap: { marginBottom: spacing.md },
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.md,
  },
  label: { marginTop: spacing.sm, marginBottom: 6 },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
  },
  icon: { marginRight: spacing.sm },
  input: {
    flex: 1,
    paddingVertical: 13,
    fontSize: 14.5,
  },
  saveBtn: {
    borderRadius: radius.pill,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: spacing.lg,
  },
  saveText: { fontWeight: '800', fontSize: 15 },
});
