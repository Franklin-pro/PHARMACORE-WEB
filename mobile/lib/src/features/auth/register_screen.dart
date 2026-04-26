import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:provider/provider.dart';

import '../../core/theme/app_colors.dart';
import '../../data/repositories/auth_repository.dart';
import '../common/brand_logo.dart';

class RegisterScreen extends StatefulWidget {
  const RegisterScreen({super.key});

  @override
  State<RegisterScreen> createState() => _RegisterScreenState();
}

class _Country {
  const _Country({
    required this.isoCode,
    required this.name,
    required this.dialCode,
    required this.currency,
    required this.flag,
  });
  final String isoCode;
  final String name;
  final String dialCode;
  final String currency;
  final String flag;
}

const List<_Country> _countries = [
  _Country(isoCode: 'RW', name: 'Rwanda', dialCode: '+250', currency: 'RWF', flag: '🇷🇼'),
  _Country(isoCode: 'KE', name: 'Kenya', dialCode: '+254', currency: 'KES', flag: '🇰🇪'),
  _Country(isoCode: 'UG', name: 'Uganda', dialCode: '+256', currency: 'UGX', flag: '🇺🇬'),
  _Country(isoCode: 'TZ', name: 'Tanzania', dialCode: '+255', currency: 'TZS', flag: '🇹🇿'),
  _Country(isoCode: 'BI', name: 'Burundi', dialCode: '+257', currency: 'BIF', flag: '🇧🇮'),
  _Country(isoCode: 'CD', name: 'DR Congo', dialCode: '+243', currency: 'CDF', flag: '🇨🇩'),
  _Country(isoCode: 'NG', name: 'Nigeria', dialCode: '+234', currency: 'NGN', flag: '🇳🇬'),
  _Country(isoCode: 'GH', name: 'Ghana', dialCode: '+233', currency: 'GHS', flag: '🇬🇭'),
  _Country(isoCode: 'ZA', name: 'South Africa', dialCode: '+27', currency: 'ZAR', flag: '🇿🇦'),
  _Country(isoCode: 'ET', name: 'Ethiopia', dialCode: '+251', currency: 'ETB', flag: '🇪🇹'),
  _Country(isoCode: 'EG', name: 'Egypt', dialCode: '+20', currency: 'EGP', flag: '🇪🇬'),
  _Country(isoCode: 'US', name: 'United States', dialCode: '+1', currency: 'USD', flag: '🇺🇸'),
  _Country(isoCode: 'GB', name: 'United Kingdom', dialCode: '+44', currency: 'GBP', flag: '🇬🇧'),
];

class _BusinessType {
  const _BusinessType({required this.value, required this.label, required this.desc, required this.icon});
  final String value;
  final String label;
  final String desc;
  final IconData icon;
}

const List<_BusinessType> _businessTypes = [
  _BusinessType(value: 'RETAIL', label: 'Retail pharmacy', desc: 'Serves walk-in patients directly', icon: Icons.storefront_outlined),
  _BusinessType(value: 'WHOLESALE', label: 'Wholesale pharmacy', desc: 'Distributes to other pharmacies', icon: Icons.inventory_2_outlined),
];

class _RegisterScreenState extends State<RegisterScreen> {
  // Step state
  int _step = 1;
  bool _loading = false;
  bool _success = false;
  String? _error;

  // Visibility toggles
  bool _obscurePw = true;
  bool _obscureConfirm = true;
  bool _agreedToTerms = false;

  // Form data
  final _tenantName = TextEditingController();
  final _tenantEmail = TextEditingController();
  _Country _country = _countries.first;
  final _phone = TextEditingController();
  String _businessType = 'RETAIL';

  final _ownerName = TextEditingController();
  final _ownerEmail = TextEditingController();
  final _address = TextEditingController();
  final _licenseNumber = TextEditingController();

  final _password = TextEditingController();
  final _confirmPassword = TextEditingController();

  final _step1Form = GlobalKey<FormState>();
  final _step2Form = GlobalKey<FormState>();
  final _step3Form = GlobalKey<FormState>();

  static final _emailRe = RegExp(r'^[^\s@]+@[^\s@]+\.[^\s@]+$');

  @override
  void dispose() {
    _tenantName.dispose();
    _tenantEmail.dispose();
    _phone.dispose();
    _ownerName.dispose();
    _ownerEmail.dispose();
    _address.dispose();
    _licenseNumber.dispose();
    _password.dispose();
    _confirmPassword.dispose();
    super.dispose();
  }

  bool _validateStep1() {
    if (!_step1Form.currentState!.validate()) return false;
    final digits = _phone.text.replaceAll(RegExp(r'\D'), '');
    if (digits.length < 7) {
      setState(() => _error = 'Please enter a valid phone number (at least 7 digits).');
      return false;
    }
    return true;
  }

  bool _validateStep2() => _step2Form.currentState!.validate();

  void _next() {
    setState(() => _error = null);
    if (_step == 1 && !_validateStep1()) return;
    if (_step == 2 && !_validateStep2()) return;
    setState(() => _step += 1);
  }

  void _back() {
    setState(() {
      _error = null;
      _step -= 1;
    });
  }

  Future<void> _submit() async {
    setState(() => _error = null);
    if (!_step3Form.currentState!.validate()) return;
    if (_password.text.length < 8) {
      setState(() => _error = 'Password must be at least 8 characters.');
      return;
    }
    if (_password.text != _confirmPassword.text) {
      setState(() => _error = 'Passwords do not match.');
      return;
    }
    if (!_agreedToTerms) {
      setState(() => _error = 'Please accept the Terms of Service and Privacy Policy.');
      return;
    }

    setState(() => _loading = true);
    try {
      final payload = <String, dynamic>{
        'tenantName': _tenantName.text.trim(),
        'tenantEmail': _tenantEmail.text.trim(),
        'tenantPhone': _phone.text.replaceAll(RegExp(r'\D'), ''),
        'address': _address.text.trim(),
        'country': _country.name,
        'licenseNumber': _licenseNumber.text.trim(),
        'currency': _country.currency,
        'pharmacyType': _businessType,
        'ownerName': _ownerName.text.trim(),
        'ownerEmail': _ownerEmail.text.trim(),
        'password': _password.text,
        'confirmPassword': _confirmPassword.text,
      };

      final user = await context.read<AuthRepository>().register(payload);
      if (!mounted) return;
      setState(() => _success = true);
      await Future<void>.delayed(const Duration(seconds: 2));
      if (!mounted) return;
      Navigator.of(context).pushNamedAndRemoveUntil(
        user != null ? '/home' : '/login',
        (_) => false,
      );
    } catch (e) {
      if (!mounted) return;
      setState(() => _error = e.toString());
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFF8FAFC),
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        elevation: 0,
        foregroundColor: AppColors.foreground,
        title: const BrandLogo(size: 32, showWordmark: true),
        leading: IconButton(
          icon: const Icon(Icons.arrow_back),
          onPressed: () => Navigator.of(context).maybePop(),
        ),
      ),
      body: SingleChildScrollView(
        keyboardDismissBehavior: ScrollViewKeyboardDismissBehavior.onDrag,
        padding: EdgeInsets.fromLTRB(
          16,
          8,
          16,
          24 + MediaQuery.viewPaddingOf(context).bottom,
        ),
        child: Center(
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 560),
            child: Card(
              elevation: 2,
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
              child: Padding(
                padding: const EdgeInsets.all(20),
                child: _success ? const _SuccessView() : _buildForm(),
              ),
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildForm() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Text(
          'Register your pharmacy',
          style: Theme.of(context).textTheme.titleLarge?.copyWith(fontWeight: FontWeight.w700),
        ),
        const SizedBox(height: 4),
        Text(
          _step == 1
              ? 'Step 1 of 3 — Pharmacy details'
              : _step == 2
                  ? 'Step 2 of 3 — Owner & location'
                  : 'Step 3 of 3 — Secure your account',
          style: const TextStyle(color: AppColors.mutedFg, fontSize: 13),
        ),
        const SizedBox(height: 20),
        _StepBar(current: _step),
        const Divider(height: 28),
        if (_error != null) ...[
          _ErrorBanner(message: _error!),
          const SizedBox(height: 14),
        ],
        if (_step == 1) _buildStep1(),
        if (_step == 2) _buildStep2(),
        if (_step == 3) _buildStep3(),
        const SizedBox(height: 18),
        const Divider(height: 1),
        const SizedBox(height: 14),
        Row(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Text('Already have an account? ', style: TextStyle(color: AppColors.mutedFg)),
            TextButton(
              onPressed: _loading
                  ? null
                  : () => Navigator.of(context).pushReplacementNamed('/login'),
              style: TextButton.styleFrom(
                padding: EdgeInsets.zero,
                minimumSize: const Size(0, 0),
                tapTargetSize: MaterialTapTargetSize.shrinkWrap,
              ),
              child: const Text('Sign in here', style: TextStyle(fontWeight: FontWeight.w600)),
            ),
          ],
        ),
      ],
    );
  }

  Widget _buildStep1() {
    return Form(
      key: _step1Form,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          _LabeledField(
            label: 'Pharmacy name',
            icon: Icons.business_outlined,
            child: TextFormField(
              controller: _tenantName,
              textInputAction: TextInputAction.next,
              decoration: _decoration('e.g. City Pharmacy', Icons.business_outlined),
              validator: (v) => (v == null || v.trim().isEmpty) ? 'Please enter the pharmacy name.' : null,
            ),
          ),
          _LabeledField(
            label: 'Pharmacy email',
            icon: Icons.mail_outline,
            child: TextFormField(
              controller: _tenantEmail,
              keyboardType: TextInputType.emailAddress,
              textInputAction: TextInputAction.next,
              decoration: _decoration('contact@pharmacy.com', Icons.mail_outline),
              validator: (v) =>
                  (v == null || !v.contains('@')) ? 'Please enter a valid pharmacy email.' : null,
            ),
          ),
          _LabeledField(
            label: 'Country',
            icon: Icons.public_outlined,
            child: DropdownButtonFormField<_Country>(
              initialValue: _country,
              isExpanded: true,
              decoration: _decoration('Select country', Icons.public_outlined),
              items: [
                for (final c in _countries)
                  DropdownMenuItem(
                    value: c,
                    child: Row(
                      children: [
                        Text(c.flag, style: const TextStyle(fontSize: 16)),
                        const SizedBox(width: 8),
                        Expanded(child: Text(c.name, overflow: TextOverflow.ellipsis)),
                        Text(c.dialCode, style: const TextStyle(color: AppColors.mutedFg, fontSize: 12)),
                      ],
                    ),
                  ),
              ],
              onChanged: (v) {
                if (v != null) setState(() => _country = v);
              },
            ),
          ),
          _LabeledField(
            label: 'Phone number',
            icon: Icons.phone_outlined,
            hint: 'Without country code',
            child: Row(
              children: [
                Container(
                  height: 56,
                  padding: const EdgeInsets.symmetric(horizontal: 12),
                  decoration: BoxDecoration(
                    color: AppColors.muted,
                    borderRadius: BorderRadius.circular(10),
                    border: Border.all(color: AppColors.border),
                  ),
                  child: Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Text(_country.flag, style: const TextStyle(fontSize: 16)),
                      const SizedBox(width: 6),
                      Text(_country.dialCode,
                          style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 14)),
                    ],
                  ),
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: TextFormField(
                    controller: _phone,
                    keyboardType: TextInputType.phone,
                    inputFormatters: [
                      FilteringTextInputFormatter.allow(RegExp(r'[0-9 ]')),
                      LengthLimitingTextInputFormatter(15),
                    ],
                    decoration: _decoration('788 123 456', null),
                    validator: (v) {
                      final digits = (v ?? '').replaceAll(RegExp(r'\D'), '');
                      if (digits.length < 7) return 'At least 7 digits';
                      return null;
                    },
                  ),
                ),
              ],
            ),
          ),
          _LabeledField(
            label: 'Business type',
            icon: Icons.storefront_outlined,
            child: Column(
              children: [
                for (final t in _businessTypes)
                  Padding(
                    padding: const EdgeInsets.only(bottom: 8),
                    child: _BusinessTypeCard(
                      type: t,
                      selected: _businessType == t.value,
                      onTap: () => setState(() => _businessType = t.value),
                    ),
                  ),
              ],
            ),
          ),
          const SizedBox(height: 8),
          ElevatedButton.icon(
            onPressed: _next,
            icon: const Icon(Icons.arrow_forward, size: 18),
            iconAlignment: IconAlignment.end,
            label: const Padding(
              padding: EdgeInsets.symmetric(vertical: 14),
              child: Text('Continue to owner details', style: TextStyle(fontWeight: FontWeight.w600)),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildStep2() {
    return Form(
      key: _step2Form,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          _LabeledField(
            label: 'Owner full name',
            icon: Icons.person_outline,
            child: TextFormField(
              controller: _ownerName,
              textInputAction: TextInputAction.next,
              decoration: _decoration('Full name', Icons.person_outline),
              validator: (v) => (v == null || v.trim().isEmpty) ? 'Please enter the owner name.' : null,
            ),
          ),
          _LabeledField(
            label: 'Owner email',
            icon: Icons.mail_outline,
            hint: 'This will be your login email',
            child: TextFormField(
              controller: _ownerEmail,
              keyboardType: TextInputType.emailAddress,
              textInputAction: TextInputAction.next,
              decoration: _decoration('owner@email.com', Icons.mail_outline),
              validator: (v) =>
                  (v == null || !_emailRe.hasMatch(v)) ? 'Please enter a valid owner email.' : null,
            ),
          ),
          _LabeledField(
            label: 'Address',
            icon: Icons.location_on_outlined,
            child: TextFormField(
              controller: _address,
              textInputAction: TextInputAction.next,
              decoration: _decoration('Street, City, Country', Icons.location_on_outlined),
              validator: (v) =>
                  (v == null || v.trim().isEmpty) ? 'Please enter the pharmacy address.' : null,
            ),
          ),
          _LabeledField(
            label: 'License number',
            icon: Icons.description_outlined,
            child: TextFormField(
              controller: _licenseNumber,
              textInputAction: TextInputAction.next,
              decoration: _decoration('Pharmacy license #', Icons.description_outlined),
              validator: (v) =>
                  (v == null || v.trim().isEmpty) ? 'Please enter the license number.' : null,
            ),
          ),
          _LabeledField(
            label: 'Currency',
            icon: Icons.public_outlined,
            hint: 'Auto-set from selected country',
            child: TextFormField(
              enabled: false,
              decoration: _decoration(null, Icons.public_outlined).copyWith(
                filled: true,
                fillColor: AppColors.muted,
              ),
              controller: TextEditingController(text: '${_country.currency} — ${_country.name}'),
            ),
          ),
          const SizedBox(height: 8),
          Row(
            children: [
              OutlinedButton.icon(
                onPressed: _back,
                icon: const Icon(Icons.arrow_back, size: 16),
                label: const Padding(
                  padding: EdgeInsets.symmetric(vertical: 14, horizontal: 8),
                  child: Text('Back'),
                ),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: ElevatedButton.icon(
                  onPressed: _next,
                  icon: const Icon(Icons.arrow_forward, size: 18),
                  iconAlignment: IconAlignment.end,
                  label: const Padding(
                    padding: EdgeInsets.symmetric(vertical: 14),
                    child: Text('Continue to security', style: TextStyle(fontWeight: FontWeight.w600)),
                  ),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildStep3() {
    final pwMatchError =
        _confirmPassword.text.isNotEmpty && _confirmPassword.text != _password.text;

    return Form(
      key: _step3Form,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          _LabeledField(
            label: 'Password',
            icon: Icons.lock_outline,
            child: TextFormField(
              controller: _password,
              obscureText: _obscurePw,
              onChanged: (_) => setState(() {}),
              decoration: _decoration('Create a strong password', Icons.lock_outline).copyWith(
                suffixIcon: IconButton(
                  icon: Icon(_obscurePw ? Icons.visibility_outlined : Icons.visibility_off_outlined),
                  onPressed: () => setState(() => _obscurePw = !_obscurePw),
                ),
              ),
              validator: (v) =>
                  (v == null || v.length < 8) ? 'Password must be at least 8 characters.' : null,
            ),
          ),
          if (_password.text.isNotEmpty)
            Padding(
              padding: const EdgeInsets.only(bottom: 12),
              child: _PasswordStrength(password: _password.text),
            ),
          _LabeledField(
            label: 'Confirm password',
            icon: Icons.lock_outline,
            child: TextFormField(
              controller: _confirmPassword,
              obscureText: _obscureConfirm,
              onChanged: (_) => setState(() {}),
              decoration: _decoration('Repeat your password', Icons.lock_outline).copyWith(
                suffixIcon: IconButton(
                  icon: Icon(
                      _obscureConfirm ? Icons.visibility_outlined : Icons.visibility_off_outlined),
                  onPressed: () => setState(() => _obscureConfirm = !_obscureConfirm),
                ),
                errorText: pwMatchError ? "Passwords don't match" : null,
                enabledBorder: pwMatchError
                    ? OutlineInputBorder(
                        borderRadius: BorderRadius.circular(10),
                        borderSide: const BorderSide(color: AppColors.destructive),
                      )
                    : null,
              ),
              validator: (v) {
                if (v == null || v.isEmpty) return 'Please confirm your password.';
                if (v != _password.text) return "Passwords don't match";
                return null;
              },
            ),
          ),
          Container(
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(
              color: AppColors.muted,
              borderRadius: BorderRadius.circular(10),
              border: Border.all(color: AppColors.border),
            ),
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Checkbox(
                  value: _agreedToTerms,
                  onChanged: (v) => setState(() => _agreedToTerms = v ?? false),
                  activeColor: AppColors.primary,
                  visualDensity: VisualDensity.compact,
                ),
                const Expanded(
                  child: Padding(
                    padding: EdgeInsets.only(top: 12),
                    child: Text(
                      'I agree to the Terms of Service and Privacy Policy. '
                      'My pharmacy data will be handled securely and in compliance with healthcare regulations.',
                      style: TextStyle(fontSize: 12, color: AppColors.mutedFg, height: 1.4),
                    ),
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 14),
          Row(
            children: [
              OutlinedButton.icon(
                onPressed: _loading ? null : _back,
                icon: const Icon(Icons.arrow_back, size: 16),
                label: const Padding(
                  padding: EdgeInsets.symmetric(vertical: 14, horizontal: 8),
                  child: Text('Back'),
                ),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: ElevatedButton(
                  onPressed: _loading ? null : _submit,
                  child: Padding(
                    padding: const EdgeInsets.symmetric(vertical: 14),
                    child: _loading
                        ? const SizedBox(
                            height: 20,
                            width: 20,
                            child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white),
                          )
                        : const Text('Complete registration',
                            style: TextStyle(fontWeight: FontWeight.w600)),
                  ),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }

  InputDecoration _decoration(String? hint, IconData? icon) => InputDecoration(
        hintText: hint,
        prefixIcon: icon == null ? null : Icon(icon, size: 20),
        contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 14),
        border: OutlineInputBorder(borderRadius: BorderRadius.circular(10)),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(10),
          borderSide: const BorderSide(color: AppColors.border),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(10),
          borderSide: const BorderSide(color: AppColors.primary, width: 1.5),
        ),
      );
}

class _LabeledField extends StatelessWidget {
  const _LabeledField({
    required this.label,
    required this.icon,
    required this.child,
    this.hint,
  });

  final String label;
  final IconData icon;
  final Widget child;
  final String? hint;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 14),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Icon(icon, size: 14, color: AppColors.primary),
              const SizedBox(width: 6),
              Text(
                label.toUpperCase(),
                style: const TextStyle(
                  fontSize: 11,
                  fontWeight: FontWeight.w700,
                  letterSpacing: 0.6,
                  color: AppColors.mutedFg,
                ),
              ),
              const Text(' *', style: TextStyle(color: AppColors.primary)),
            ],
          ),
          const SizedBox(height: 6),
          child,
          if (hint != null) ...[
            const SizedBox(height: 4),
            Text(hint!, style: const TextStyle(fontSize: 11, color: AppColors.mutedFg)),
          ],
        ],
      ),
    );
  }
}

class _StepBar extends StatelessWidget {
  const _StepBar({required this.current});
  final int current;

  static const _titles = ['Pharmacy', 'Owner', 'Security'];

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        for (int i = 0; i < 3; i++) ...[
          _StepDot(number: i + 1, title: _titles[i], current: current),
          if (i < 2)
            Expanded(
              child: Container(
                height: 2,
                margin: const EdgeInsets.only(bottom: 18),
                color: current > i + 1 ? AppColors.primary : AppColors.border,
              ),
            ),
        ],
      ],
    );
  }
}

class _StepDot extends StatelessWidget {
  const _StepDot({required this.number, required this.title, required this.current});
  final int number;
  final String title;
  final int current;

  @override
  Widget build(BuildContext context) {
    final done = current > number;
    final active = current == number;
    return Column(
      mainAxisSize: MainAxisSize.min,
      children: [
        Container(
          width: 32,
          height: 32,
          alignment: Alignment.center,
          decoration: BoxDecoration(
            shape: BoxShape.circle,
            color: done
                ? AppColors.primary
                : active
                    ? Colors.white
                    : Colors.white,
            border: Border.all(
              color: done || active ? AppColors.primary : AppColors.border,
              width: 2,
            ),
            boxShadow: active
                ? [
                    BoxShadow(
                      color: AppColors.primary.withValues(alpha: 0.2),
                      blurRadius: 8,
                      spreadRadius: 2,
                    ),
                  ]
                : null,
          ),
          child: done
              ? const Icon(Icons.check, color: Colors.white, size: 16)
              : Text(
                  '$number',
                  style: TextStyle(
                    color: active ? AppColors.primary : AppColors.mutedFg,
                    fontWeight: FontWeight.w700,
                    fontSize: 13,
                  ),
                ),
        ),
        const SizedBox(height: 4),
        Text(
          title,
          style: TextStyle(
            fontSize: 11,
            fontWeight: FontWeight.w600,
            color: active
                ? AppColors.primary
                : done
                    ? AppColors.primary
                    : AppColors.mutedFg,
          ),
        ),
      ],
    );
  }
}

class _BusinessTypeCard extends StatelessWidget {
  const _BusinessTypeCard({required this.type, required this.selected, required this.onTap});
  final _BusinessType type;
  final bool selected;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(12),
      child: Container(
        padding: const EdgeInsets.all(14),
        decoration: BoxDecoration(
          color: selected ? AppColors.primary.withValues(alpha: 0.06) : Colors.white,
          borderRadius: BorderRadius.circular(12),
          border: Border.all(
            color: selected ? AppColors.primary : AppColors.border,
            width: selected ? 2 : 1,
          ),
        ),
        child: Row(
          children: [
            Icon(type.icon, color: selected ? AppColors.primary : AppColors.mutedFg, size: 22),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    type.label,
                    style: TextStyle(
                      fontWeight: FontWeight.w700,
                      color: selected ? AppColors.primary : AppColors.foreground,
                    ),
                  ),
                  const SizedBox(height: 2),
                  Text(
                    type.desc,
                    style: const TextStyle(fontSize: 12, color: AppColors.mutedFg),
                  ),
                ],
              ),
            ),
            if (selected) const Icon(Icons.check_circle, color: AppColors.primary, size: 20),
          ],
        ),
      ),
    );
  }
}

class _PasswordStrength extends StatelessWidget {
  const _PasswordStrength({required this.password});
  final String password;

  @override
  Widget build(BuildContext context) {
    final checks = [
      password.length >= 8,
      RegExp(r'[A-Z]').hasMatch(password),
      RegExp(r'[0-9]').hasMatch(password),
      RegExp(r'[^A-Za-z0-9]').hasMatch(password),
    ];
    final score = checks.where((c) => c).length;
    const labels = ['Weak', 'Fair', 'Good', 'Strong'];
    const colors = [
      Color(0xFFF87171),
      Color(0xFFFBBF24),
      Color(0xFF60A5FA),
      AppColors.primary,
    ];
    final activeColor = score == 0 ? AppColors.mutedFg : colors[score - 1];

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          children: [
            for (int i = 0; i < 4; i++) ...[
              Expanded(
                child: Container(
                  height: 4,
                  decoration: BoxDecoration(
                    color: i < score ? colors[score - 1] : AppColors.border,
                    borderRadius: BorderRadius.circular(2),
                  ),
                ),
              ),
              if (i < 3) const SizedBox(width: 4),
            ],
          ],
        ),
        const SizedBox(height: 6),
        Text(
          score == 0 ? '' : labels[score - 1],
          style: TextStyle(fontSize: 11, color: activeColor, fontWeight: FontWeight.w600),
        ),
      ],
    );
  }
}

class _ErrorBanner extends StatelessWidget {
  const _ErrorBanner({required this.message});
  final String message;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: AppColors.destructive.withValues(alpha: 0.08),
        borderRadius: BorderRadius.circular(10),
        border: Border.all(color: AppColors.destructive.withValues(alpha: 0.2)),
      ),
      child: Row(
        children: [
          const Icon(Icons.error_outline, color: AppColors.destructive, size: 18),
          const SizedBox(width: 10),
          Expanded(
            child: Text(
              message,
              style: const TextStyle(color: AppColors.destructive, fontSize: 13),
            ),
          ),
        ],
      ),
    );
  }
}

class _SuccessView extends StatelessWidget {
  const _SuccessView();

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 32),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Container(
            width: 80,
            height: 80,
            decoration: BoxDecoration(
              shape: BoxShape.circle,
              gradient: const LinearGradient(
                colors: [AppColors.primaryLight, AppColors.primary],
                begin: Alignment.topLeft,
                end: Alignment.bottomRight,
              ),
              boxShadow: [
                BoxShadow(
                  color: AppColors.primary.withValues(alpha: 0.3),
                  blurRadius: 20,
                  offset: const Offset(0, 8),
                ),
              ],
            ),
            child: const Icon(Icons.check, color: Colors.white, size: 40),
          ),
          const SizedBox(height: 24),
          Text(
            "You're all set!",
            style:
                Theme.of(context).textTheme.titleLarge?.copyWith(fontWeight: FontWeight.w700),
          ),
          const SizedBox(height: 8),
          const Text(
            'Your pharmacy account has been created. Redirecting you to your dashboard…',
            textAlign: TextAlign.center,
            style: TextStyle(color: AppColors.mutedFg, fontSize: 13, height: 1.5),
          ),
          const SizedBox(height: 16),
          const SizedBox(
            width: 24,
            height: 24,
            child: CircularProgressIndicator(strokeWidth: 2),
          ),
        ],
      ),
    );
  }
}
