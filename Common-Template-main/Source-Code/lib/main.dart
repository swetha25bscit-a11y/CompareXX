import 'package:material_ui/material_ui.dart';

import 'screens/splash_screen.dart';
import 'theme/app_theme.dart';

void main() {
  runApp(const DogParksNearApp());
}

class DogParksNearApp extends StatelessWidget {
  const DogParksNearApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'DogParksNear',
      theme: AppTheme.lightTheme,
      home: const SplashScreen(),
    );
  }
}
