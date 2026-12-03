import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useApp, useTheme } from '../context/AppContext';
import { radius, spacing } from '../constants/theme';

const PRESET_MOBILE = (process.env.EXPO_PUBLIC_DEMO_MOBILE || '').trim();
const PRESET_OTP = (process.env.EXPO_PUBLIC_DEMO_OTP || '').trim();

export default function AuthScreen() {
  const { requestOtp, verifyOtpLogin, register, showModal } = useApp();
  const { colors, type } = useTheme();

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [mobile, setMobile] = useState(PRESET_MOBILE);
  const [otp, setOtp] = useState('');
  const [otpStatus, setOtpStatus] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const [sendingOtp, setSendingOtp] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [upiId, setUpiId] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const t = setTimeout(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const onFillPreset = () => {
    if (PRESET_MOBILE) setMobile(PRESET_MOBILE);
    if (PRESET_OTP) setOtp(PRESET_OTP);
    setOtpStatus('Preset .env mobile & OTP loaded. Tap Verify & Login.');
  };

  const onSendOtp = async () => {
    const clean = mobile.replace(/\D/g, '');
    if (clean.length < 10) {
      showModal({
        title: 'Valid Mobile Required',
        message: 'Please enter a valid 10-digit mobile number.',
        tone: 'danger',
      });
      return;
    }
    setSendingOtp(true);
    try {
      const res = await requestOtp({ mobile: clean });
      setOtpStatus(res.message || 'OTP sent to your mobile.');
      setCooldown(res.cooldownSeconds || 30);
    } catch (err) {
      showModal({
        title: 'OTP Request Failed',
        message: err.message,
        tone: 'danger',
      });
    } finally {
      setSendingOtp(false);
    }
  };

  const onSubmitLogin = async () => {
    const cleanMobile = mobile.replace(/\D/g, '');
    const cleanOtp = otp.replace(/\D/g, '');

    if (cleanMobile.length < 10) {
      showModal({
        title: 'Mobile Required',
        message: 'Please enter your 10-digit mobile number.',
        tone: 'danger',
      });
      return;
    }
    if (cleanOtp.length !== 6) {
      showModal({
        title: 'Invalid OTP',
        message: 'Please enter the 6-digit OTP code.',
        tone: 'danger',
      });
      return;
    }

    setSubmitting(true);
    try {
      await verifyOtpLogin({ mobile: cleanMobile, otp: cleanOtp });
    } catch (err) {
      showModal({
        title: 'Verification Failed',
        message: err.message,
        tone: 'danger',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const onSubmitRegister = async () => {
    const cleanMobile = mobile.replace(/\D/g, '');
    if (!name.trim() || cleanMobile.length < 10 || !email.trim()) {
      showModal({
        title: 'Required Fields',
        message: 'Please enter Full Name, 10-digit Mobile, and Email.',
        tone: 'danger',
      });
      return;
    }

    setSubmitting(true);
    try {
      await register({
        name: name.trim(),
        mobile: cleanMobile,
        email: email.trim(),
        upiId: upiId.trim(),
      });
    } catch (err) {
      showModal({
        title: 'Registration Failed',
        message: err.message,
        tone: 'danger',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]}>
      <LinearGradient
        colors={[colors.topGlow, colors.bg]}
        style={styles.topGlow}
        pointerEvents="none"
      />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Fintech Hero Branding */}
          <LinearGradient
            colors={colors.brandGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.heroCard}
          >
            <View style={styles.heroTopRow}>
              <View style={styles.logoMark}>
                <Ionicons name="play" size={20} color="#FFFFFF" />
              </View>
              <View style={styles.securityPill}>
                <Ionicons name="shield-checkmark" size={12} color="#FFFFFF" />
                <Text style={styles.securityPillText}>OTP Verified</Text>
              </View>
            </View>
            <Text style={styles.brandTitle}>AdEarn</Text>
            <Text style={styles.brandSubtitle}>
              Watch verified brand ads & withdraw instant UPI rewards.
            </Text>
          </LinearGradient>

          {/* Segmented Mode Switch */}
          <View
            style={[
              styles.segmentBar,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <TouchableOpacity
              style={[styles.segmentBtn, mode === 'login' && { backgroundColor: colors.primary }]}
              onPress={() => setMode('login')}
            >
              <Ionicons
                name="phone-portrait-outline"
                size={15}
                color={mode === 'login' ? '#FFFFFF' : colors.textSecondary}
              />
              <Text
                style={[
                  styles.segmentText,
                  { color: mode === 'login' ? '#FFFFFF' : colors.textSecondary },
                ]}
              >
                Mobile OTP
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.segmentBtn,
                mode === 'register' && { backgroundColor: colors.primary },
              ]}
              onPress={() => setMode('register')}
            >
              <Ionicons
                name="person-add-outline"
                size={15}
                color={mode === 'register' ? '#FFFFFF' : colors.textSecondary}
              />
              <Text
                style={[
                  styles.segmentText,
                  { color: mode === 'register' ? '#FFFFFF' : colors.textSecondary },
                ]}
              >
                New Account
              </Text>
            </TouchableOpacity>
          </View>

          {/* Auth Card */}
          <View
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            {mode === 'login' ? (
              <>
                <View style={styles.cardHeaderRow}>
                  <Text style={type.h2}>Sign in with Mobile</Text>
                  {PRESET_MOBILE && PRESET_OTP ? (
                    <TouchableOpacity
                      style={[styles.presetChip, { backgroundColor: colors.primarySoft }]}
                      onPress={onFillPreset}
                      activeOpacity={0.8}
                    >
                      <Ionicons name="flash" size={12} color={colors.primary} />
                      <Text style={[styles.presetChipText, { color: colors.primary }]}>
                        Use .env Preset
                      </Text>
                    </TouchableOpacity>
                  ) : null}
                </View>

                <Text style={[type.caption, styles.label]}>Mobile Number</Text>
                <View
                  style={[
                    styles.inputWrap,
                    { backgroundColor: colors.bg, borderColor: colors.border },
                  ]}
                >
                  <View style={[styles.prefixPill, { backgroundColor: colors.primarySoft }]}>
                    <Text style={[styles.prefixText, { color: colors.primary }]}>+91</Text>
                  </View>
                  <TextInput
                    style={[styles.input, { color: colors.textPrimary }]}
                    value={mobile}
                    onChangeText={(txt) => setMobile(txt.replace(/\D/g, '').slice(0, 10))}
                    keyboardType="phone-pad"
                    maxLength={10}
                    placeholder="Mobile number"
                    placeholderTextColor={colors.textMuted}
                  />
                  <TouchableOpacity
                    style={[
                      styles.sendOtpBtn,
                      { backgroundColor: cooldown > 0 ? colors.surfaceAlt : colors.primarySoft },
                    ]}
                    disabled={sendingOtp || cooldown > 0}
                    onPress={onSendOtp}
                  >
                    {sendingOtp ? (
                      <ActivityIndicator size="small" color={colors.primary} />
                    ) : (
                      <Text
                        style={[
                          styles.sendOtpText,
                          { color: cooldown > 0 ? colors.textMuted : colors.primary },
                        ]}
                      >
                        {cooldown > 0 ? `${cooldown}s` : 'Send OTP'}
                      </Text>
                    )}
                  </TouchableOpacity>
                </View>

                {otpStatus ? (
                  <View
                    style={[
                      styles.statusNote,
                      { backgroundColor: colors.success + '14', borderColor: colors.success + '40' },
                    ]}
                  >
                    <Ionicons name="checkmark-circle" size={15} color={colors.success} />
                    <Text style={[styles.statusNoteText, { color: colors.success }]}>
                      {otpStatus}
                    </Text>
                  </View>
                ) : null}

                <Text style={[type.caption, styles.label]}>6-Digit OTP</Text>
                <View
                  style={[
                    styles.inputWrap,
                    { backgroundColor: colors.bg, borderColor: colors.border },
                  ]}
                >
                  <Ionicons
                    name="keypad-outline"
                    size={18}
                    color={colors.primary}
                    style={styles.icon}
                  />
                  <TextInput
                    style={[styles.input, styles.otpInput, { color: colors.textPrimary }]}
                    value={otp}
                    onChangeText={(txt) => setOtp(txt.replace(/\D/g, '').slice(0, 6))}
                    keyboardType="number-pad"
                    maxLength={6}
                    secureTextEntry={false}
                    placeholder="Enter 6-digit OTP"
                    placeholderTextColor={colors.textMuted}
                  />
                </View>

                <TouchableOpacity
                  style={[
                    styles.submitBtn,
                    { backgroundColor: colors.primary },
                    submitting && { opacity: 0.7 },
                  ]}
                  activeOpacity={0.85}
                  onPress={onSubmitLogin}
                  disabled={submitting}
                >
                  {submitting ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <View style={styles.btnInner}>
                      <Text style={styles.submitText}>Verify & Login</Text>
                      <Ionicons
                        name="arrow-forward"
                        size={16}
                        color="#FFFFFF"
                        style={{ marginLeft: 6 }}
                      />
                    </View>
                  )}
                </TouchableOpacity>
              </>
            ) : (
              <>
                <Text style={[type.h2, { marginBottom: spacing.sm }]}>Create AdEarn Account</Text>

                <Text style={[type.caption, styles.label]}>Full Name</Text>
                <View
                  style={[
                    styles.inputWrap,
                    { backgroundColor: colors.bg, borderColor: colors.border },
                  ]}
                >
                  <Ionicons
                    name="person-outline"
                    size={17}
                    color={colors.primary}
                    style={styles.icon}
                  />
                  <TextInput
                    style={[styles.input, { color: colors.textPrimary }]}
                    value={name}
                    onChangeText={setName}
                    placeholder="Your full name"
                    placeholderTextColor={colors.textMuted}
                  />
                </View>

                <Text style={[type.caption, styles.label]}>Mobile Number</Text>
                <View
                  style={[
                    styles.inputWrap,
                    { backgroundColor: colors.bg, borderColor: colors.border },
                  ]}
                >
                  <View style={[styles.prefixPill, { backgroundColor: colors.primarySoft }]}>
                    <Text style={[styles.prefixText, { color: colors.primary }]}>+91</Text>
                  </View>
                  <TextInput
                    style={[styles.input, { color: colors.textPrimary }]}
                    value={mobile}
                    onChangeText={(txt) => setMobile(txt.replace(/\D/g, '').slice(0, 10))}
                    keyboardType="phone-pad"
                    maxLength={10}
                    placeholder="Mobile number"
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
                  <Ionicons
                    name="mail-outline"
                    size={17}
                    color={colors.primary}
                    style={styles.icon}
                  />
                  <TextInput
                    style={[styles.input, { color: colors.textPrimary }]}
                    value={email}
                    onChangeText={setEmail}
                    autoCapitalize="none"
                    keyboardType="email-address"
                    placeholder="name@email.com"
                    placeholderTextColor={colors.textMuted}
                  />
                </View>

                <Text style={[type.caption, styles.label]}>UPI ID (Optional)</Text>
                <View
                  style={[
                    styles.inputWrap,
                    { backgroundColor: colors.bg, borderColor: colors.border },
                  ]}
                >
                  <Ionicons
                    name="at-outline"
                    size={17}
                    color={colors.primary}
                    style={styles.icon}
                  />
                  <TextInput
                    style={[styles.input, { color: colors.textPrimary }]}
                    value={upiId}
                    onChangeText={setUpiId}
                    autoCapitalize="none"
                    placeholder="yourname@okaxis"
                    placeholderTextColor={colors.textMuted}
                  />
                </View>

                <TouchableOpacity
                  style={[
                    styles.submitBtn,
                    { backgroundColor: colors.primary },
                    submitting && { opacity: 0.7 },
                  ]}
                  activeOpacity={0.85}
                  onPress={onSubmitRegister}
                  disabled={submitting}
                >
                  {submitting ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text style={styles.submitText}>Create Account</Text>
                  )}
                </TouchableOpacity>
              </>
            )}
          </View>

          <View style={styles.securityFooter}>
            <Ionicons name="lock-closed" size={13} color={colors.success} />
            <Text style={[type.caption, { marginLeft: 6 }]}>
              HMAC-SHA256 Token Auth • Rate-Limited OTP Protection
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  topGlow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 220,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: spacing.md,
    paddingBottom: spacing.xl,
  },
  heroCard: {
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  logoMark: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  securityPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.18)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  securityPillText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
    marginLeft: 4,
  },
  brandTitle: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '900',
    marginTop: spacing.md,
  },
  brandSubtitle: {
    color: '#DBEAFE',
    fontSize: 13,
    marginTop: 4,
    lineHeight: 18,
  },
  segmentBar: {
    flexDirection: 'row',
    borderRadius: radius.pill,
    borderWidth: 1,
    padding: 4,
    marginTop: spacing.md,
  },
  segmentBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: radius.pill,
  },
  segmentText: {
    fontSize: 13,
    fontWeight: '700',
    marginLeft: 6,
  },
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.lg,
    marginTop: spacing.md,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  presetChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
  },
  presetChipText: {
    fontSize: 11.5,
    fontWeight: '700',
    marginLeft: 4,
  },
  label: {
    marginTop: spacing.xs,
    marginBottom: 6,
    fontWeight: '600',
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.sm + 2,
    marginBottom: spacing.sm,
  },
  prefixPill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.sm,
    marginRight: spacing.sm,
  },
  prefixText: {
    fontSize: 13,
    fontWeight: '800',
  },
  icon: {
    marginRight: spacing.sm,
    marginLeft: 4,
  },
  input: {
    flex: 1,
    paddingVertical: 13,
    fontSize: 15,
    fontWeight: '600',
  },
  otpInput: {
    letterSpacing: 4,
    fontSize: 16,
    fontWeight: '700',
  },
  sendOtpBtn: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: radius.pill,
    marginLeft: spacing.xs,
  },
  sendOtpText: {
    fontSize: 12,
    fontWeight: '800',
  },
  statusNote: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 8,
    marginBottom: spacing.sm,
  },
  statusNoteText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 6,
    flex: 1,
  },
  submitBtn: {
    borderRadius: radius.pill,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: spacing.md,
  },
  btnInner: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  submitText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 15,
  },
  securityFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.md,
  },
});
