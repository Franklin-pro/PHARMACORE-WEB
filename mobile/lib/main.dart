import 'package:connectivity_plus/connectivity_plus.dart';
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import 'src/core/connectivity/connectivity_service.dart';
import 'src/core/network/api_client.dart';
import 'src/core/storage/local_storage.dart';
import 'src/core/sync/sync_engine.dart';
import 'src/core/sync/sync_queue.dart';
import 'src/core/theme/app_theme.dart';
import 'src/data/repositories/auth_repository.dart';
import 'src/data/repositories/medicine_repository.dart';
import 'src/data/repositories/notification_repository.dart';
import 'src/data/repositories/sales_repository.dart';
import 'src/features/auth/login_screen.dart';
import 'src/features/auth/register_screen.dart';
import 'src/features/auth/splash_screen.dart';
import 'src/features/dashboard/home_shell.dart';
import 'src/features/sales/new_sale_screen.dart';
import 'src/features/sync_status/sync_status_screen.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await LocalStorage.instance.init();
  runApp(const PharmaLinkrApp());
}

class PharmaLinkrApp extends StatelessWidget {
  const PharmaLinkrApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MultiProvider(
      providers: [
        Provider<LocalStorage>.value(value: LocalStorage.instance),
        Provider<ApiClient>(create: (_) => ApiClient()),
        ChangeNotifierProvider<ConnectivityService>(
          create: (_) => ConnectivityService(Connectivity())..init(),
        ),
        ChangeNotifierProvider<SyncQueue>(
          create: (ctx) => SyncQueue(ctx.read<LocalStorage>()),
        ),
        ChangeNotifierProxyProvider3<SyncQueue, ApiClient, ConnectivityService,
            SyncEngine>(
          create: (ctx) => SyncEngine(
            queue: ctx.read<SyncQueue>(),
            api: ctx.read<ApiClient>(),
            connectivity: ctx.read<ConnectivityService>(),
          ),
          update: (_, _, _, _, previous) => previous!,
        ),
        ChangeNotifierProvider<AuthRepository>(
          create: (ctx) {
            final repo = AuthRepository(
              api: ctx.read<ApiClient>(),
              storage: ctx.read<LocalStorage>(),
            );
            ctx.read<ApiClient>().onUnauthorized(repo.logout);
            return repo;
          },
        ),
        ChangeNotifierProvider<MedicineRepository>(
          create: (ctx) => MedicineRepository(
            api: ctx.read<ApiClient>(),
            storage: ctx.read<LocalStorage>(),
            connectivity: ctx.read<ConnectivityService>(),
            queue: ctx.read<SyncQueue>(),
            engine: ctx.read<SyncEngine>(),
          ),
        ),
        ChangeNotifierProvider<SalesRepository>(
          create: (ctx) => SalesRepository(
            api: ctx.read<ApiClient>(),
            storage: ctx.read<LocalStorage>(),
            connectivity: ctx.read<ConnectivityService>(),
            queue: ctx.read<SyncQueue>(),
            engine: ctx.read<SyncEngine>(),
          ),
        ),
        ChangeNotifierProvider<NotificationRepository>(
          create: (ctx) => NotificationRepository(
            api: ctx.read<ApiClient>(),
            storage: ctx.read<LocalStorage>(),
            connectivity: ctx.read<ConnectivityService>(),
          ),
        ),
      ],
      child: MaterialApp(
        title: 'PharmaLinkr',
        debugShowCheckedModeBanner: false,
        theme: AppTheme.light(),
        darkTheme: AppTheme.dark(),
        initialRoute: '/',
        routes: {
          '/': (_) => const SplashScreen(),
          '/login': (_) => const LoginScreen(),
          '/register': (_) => const RegisterScreen(),
          '/home': (_) => const HomeShell(),
          '/sync': (_) => const SyncStatusScreen(),
          '/sales/new': (_) => const NewSaleScreen(),
        },
      ),
    );
  }
}
