import { useRef, useState, type ComponentRef } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, TextInput, View, Image } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { KeyboardAwareScrollViewCompat } from '@/components/KeyboardAwareScrollViewCompat';
import { useColors } from '@/hooks/useColors';
import { isFirebaseConfigured } from '@/lib/firebase';
import { useFarmData } from '@/context/FarmDataContext';
import { router } from 'expo-router';

function authMessage(error: unknown) {
  const code = (error as { code?: string })?.code;
  if (code === 'auth/invalid-email') return 'Enter a valid email address.';
  if (code === 'auth/weak-password') return 'Password should be at least 6 characters.';
  if (code === 'auth/email-already-in-use') return 'An account with this email already exists.';
  if (code === 'auth/too-many-requests') return 'Too many attempts. Wait a moment and try again.';
  if (code === 'auth/network-request-failed') return 'Could not reach Firebase. Check your internet connection.';
  if (code === 'auth/configuration-not-found') return 'Email/password sign-in is not enabled in Firebase Authentication.';
  if (!isFirebaseConfigured) return 'Firebase settings are missing. Check the app configuration.';
  return 'Registration failed. Check your details and try again.';
}

export function FirebaseSignUpScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { signUp } = useFarmData();
  const passwordRef = useRef<ComponentRef<typeof TextInput>>(null);
  const confirmPasswordRef = useRef<ComponentRef<typeof TextInput>>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [messageIsSuccess, setMessageIsSuccess] = useState(false);

  const validateForm = () => {
    if (!email.trim() || !password || !confirmPassword) {
      setMessage('Please fill in all fields.');
      return false;
    }
    if (password !== confirmPassword) {
      setMessage('Passwords do not match.');
      return false;
    }
    if (password.length < 6) {
      setMessage('Password must be at least 6 characters.');
      return false;
    }
    return true;
  };

  const submit = async () => {
    setMessage('');
    setMessageIsSuccess(false);
    if (!validateForm()) return;
    setBusy(true);
    try {
      await signUp(email, password);
    } catch (error) {
      setMessage(authMessage(error));
    } finally {
      setBusy(false);
    }
  };

  const goToLogin = () => {
    router.back();
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <KeyboardAwareScrollViewCompat
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: Platform.OS === 'web' ? 67 : insets.top + 24,
            paddingBottom: Platform.OS === 'web' ? 34 : insets.bottom + 24,
          },
        ]}
        bottomOffset={68}
        keyboardDismissMode="interactive"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.column}>
          <View style={styles.brandMark}>
            <Image
              source={require('../assets/images/logo.png')}
              style={styles.brandImage}
              resizeMode="cover"
              accessibilityLabel="Baboyan ni Kuya Alquin pig logo"
            />
          </View>
          <Text style={[styles.eyebrow, { color: colors.primary }]}>SWINE FARM CONTROL</Text>
          <Text style={[styles.title, { color: colors.foreground }]}>CREATE ACCOUNT</Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            Register to access your farm control room.
          </Text>

          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            {!isFirebaseConfigured && (
              <View style={styles.configNotice}>
                <Feather name="alert-circle" size={17} color={colors.destructive} />
                <Text style={[styles.configText, { color: colors.destructive }]}>
                  Firebase settings are not available to this app.
                </Text>
              </View>
            )}
            <Text style={[styles.label, { color: colors.foreground }]}>Email address</Text>
            <View style={[styles.inputWrap, { backgroundColor: colors.background, borderColor: colors.border }]}>
              <Feather name="mail" size={17} color={colors.mutedForeground} />
              <TextInput
                testID="signup-email"
                style={[styles.input, { color: colors.foreground }]}
                placeholder="Enter your email"
                placeholderTextColor={colors.mutedForeground}
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="email-address"
                textContentType="emailAddress"
                autoComplete="email"
                returnKeyType="next"
                onSubmitEditing={() => passwordRef.current?.focus()}
                editable={!busy}
              />
            </View>

            <Text style={[styles.label, { color: colors.foreground }]}>Password</Text>
            <View style={[styles.inputWrap, { backgroundColor: colors.background, borderColor: colors.border }]}>
              <Feather name="lock" size={17} color={colors.mutedForeground} />
              <TextInput
                ref={passwordRef}
                testID="signup-password"
                style={[styles.input, { color: colors.foreground }]}
                placeholder="Enter your password"
                placeholderTextColor={colors.mutedForeground}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                textContentType="newPassword"
                autoComplete="new-password"
                returnKeyType="next"
                onSubmitEditing={() => confirmPasswordRef.current?.focus()}
                editable={!busy}
              />
              <Pressable
                testID="toggle-password-visibility"
                onPress={() => setShowPassword((shown) => !shown)}
                accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
                hitSlop={10}
              >
                <Feather name={showPassword ? 'eye-off' : 'eye'} size={18} color={colors.mutedForeground} />
              </Pressable>
            </View>

            <Text style={[styles.label, { color: colors.foreground }]}>Confirm Password</Text>
            <View style={[styles.inputWrap, { backgroundColor: colors.background, borderColor: colors.border }]}>
              <Feather name="lock" size={17} color={colors.mutedForeground} />
              <TextInput
                ref={confirmPasswordRef}
                testID="signup-confirm-password"
                style={[styles.input, { color: colors.foreground }]}
                placeholder="Confirm your password"
                placeholderTextColor={colors.mutedForeground}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry={!showPassword}
                textContentType="newPassword"
                autoComplete="new-password"
                returnKeyType="go"
                onSubmitEditing={submit}
                editable={!busy}
              />
              <Pressable
                testID="toggle-confirm-password-visibility"
                onPress={() => setShowPassword((shown) => !shown)}
                accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
                hitSlop={10}
              >
                <Feather name={showPassword ? 'eye-off' : 'eye'} size={18} color={colors.mutedForeground} />
              </Pressable>
            </View>

            {!!message && (
              <View style={[styles.message, { backgroundColor: messageIsSuccess ? '#e5f1e5' : '#fff0ec' }]}>
                <Feather
                  name={messageIsSuccess ? 'check-circle' : 'alert-circle'}
                  size={16}
                  color={messageIsSuccess ? colors.primary : colors.destructive}
                />
                <Text style={[styles.messageText, { color: messageIsSuccess ? colors.primary : colors.destructive }]}>
                  {message}
                </Text>
              </View>
            )}

            <Pressable
              testID="signup-submit"
              disabled={busy || !isFirebaseConfigured}
              onPress={submit}
              style={({ pressed }) => [
                styles.submit,
                { backgroundColor: colors.primary, opacity: pressed || busy || !isFirebaseConfigured ? 0.72 : 1 },
              ]}
            >
              {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitText}>Create Account</Text>}
              {!busy && <Feather name="arrow-right" size={18} color="#fff" />}
            </Pressable>
            <View style={styles.secureNote}>
              <Feather name="shield" size={14} color={colors.mutedForeground} />
              <Text style={[styles.secureText, { color: colors.mutedForeground }]}>
                Secure sign-up powered by Firebase
              </Text>
            </View>
          </View>
          <View style={styles.footerRow}>
            <Text style={[styles.footer, { color: colors.mutedForeground }]}>
              Already have an account?
            </Text>
            <Pressable onPress={goToLogin} hitSlop={8}>
              <Text style={[styles.footerLink, { color: colors.primary }]}>Sign in</Text>
            </Pressable>
          </View>
          <Text style={[styles.footer, { color: colors.mutedForeground }]}>
            Farm access is limited to authorized accounts.
          </Text>
        </View>
      </KeyboardAwareScrollViewCompat>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scroll: { flex: 1 },
  content: { flexGrow: 1, paddingHorizontal: 22, justifyContent: 'center' },
  column: { width: '100%', maxWidth: 440, alignSelf: 'center' },
  brandMark: { width: 64, height: 64, borderRadius: 20, marginBottom: 22, borderWidth: 2, borderColor: '#000', overflow: 'hidden' },
  brandImage: { width: '100%', height: '100%', transform: [{ scale: 1.2 }] },
  eyebrow: { fontSize: 11, fontWeight: '700', letterSpacing: 1.5, marginBottom: 9 },
  title: { fontSize: 31, lineHeight: 38, fontWeight: '700', letterSpacing: -0.8 },
  subtitle: { fontSize: 14, lineHeight: 21, marginTop: 8, marginBottom: 24, maxWidth: 350 },
  card: { borderRadius: 14, borderWidth: 1, padding: 19 },
  configNotice: { flexDirection: 'row', gap: 9, alignItems: 'center', marginBottom: 17 },
  configText: { fontSize: 12, lineHeight: 17, flex: 1, fontWeight: '600' },
  label: { fontSize: 13, fontWeight: '600', marginBottom: 8, marginTop: 4 },
  inputWrap: { height: 50, borderWidth: 1, borderRadius: 9, paddingHorizontal: 13, flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 18 },
  input: { flex: 1, minWidth: 0, height: '100%', fontSize: 14 },
  message: { borderRadius: 10, padding: 11, flexDirection: 'row', gap: 8, alignItems: 'flex-start', marginTop: 1, marginBottom: 14 },
  messageText: { flex: 1, fontSize: 12, lineHeight: 17, fontWeight: '500' },
  submit: { height: 50, borderRadius: 9, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9, marginTop: 2 },
  submitText: { color: '#fff', fontSize: 14, fontWeight: '700' },
  secureNote: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 7, marginTop: 16 },
  secureText: { fontSize: 11 },
  footer: { fontSize: 12, textAlign: 'center', marginTop: 19 },
  footerRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6, marginTop: 16 },
  footerLink: { fontSize: 12, fontWeight: '700' },
});