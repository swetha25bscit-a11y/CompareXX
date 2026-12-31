import 'package:material_ui/material_ui.dart';

import '../models/dog_park.dart';
import '../services/park_service.dart';
import '../theme/app_theme.dart';
import 'park_detail_screen.dart';

enum _PlaceCategory { all, park, cafe, trail }

enum _LocationPermissionState { granted, denied, permanentlyDenied }

class _MapPlace {
  const _MapPlace({
    required this.id,
    required this.name,
    required this.category,
    required this.subtitle,
    required this.rating,
    required this.distanceLabel,
    required this.dx,
    required this.dy,
    this.park,
  });

  final String id;
  final String name;
  final _PlaceCategory category;
  final String subtitle;
  final double rating;
  final String distanceLabel;
  final double dx;
  final double dy;
  final DogPark? park;

  IconData get icon {
    switch (category) {
      case _PlaceCategory.park:
        return Icons.park;
      case _PlaceCategory.cafe:
        return Icons.local_cafe;
      case _PlaceCategory.trail:
        return Icons.terrain;
      case _PlaceCategory.all:
        return Icons.place;
    }
  }

  Color get color {
    switch (category) {
      case _PlaceCategory.park:
        return AppColors.forestGreen;
      case _PlaceCategory.cafe:
        return AppColors.warmAmber;
      case _PlaceCategory.trail:
        return AppColors.leafGreen;
      case _PlaceCategory.all:
        return AppColors.forestGreen;
    }
  }

  String get categoryLabel {
    switch (category) {
      case _PlaceCategory.park:
        return 'Park';
      case _PlaceCategory.cafe:
        return 'Cafe';
      case _PlaceCategory.trail:
        return 'Trail';
      case _PlaceCategory.all:
        return 'All';
    }
  }
}

class ExploreMapScreen extends StatefulWidget {
  const ExploreMapScreen({
    super.key,
    required this.parkService,
    required this.onFavoritesChanged,
  });

  final ParkService parkService;
  final VoidCallback onFavoritesChanged;

  @override
  State<ExploreMapScreen> createState() => _ExploreMapScreenState();
}

class _ExploreMapScreenState extends State<ExploreMapScreen> {
  final TransformationController _mapController = TransformationController();
  _PlaceCategory _selectedCategory = _PlaceCategory.all;
  _LocationPermissionState _permissionState = _LocationPermissionState.granted;
  _MapPlace? _selectedPlace;

  @override
  void dispose() {
    _mapController.dispose();
    super.dispose();
  }

  List<_MapPlace> _buildPlaces() {
    final parks = widget.parkService.getParks();
    final cafes = widget.parkService.getRecommendedCafes();
    final trails = widget.parkService.getPopularTrails();

    final parkCoords = [
      const Offset(0.24, 0.30),
      const Offset(0.72, 0.28),
      const Offset(0.45, 0.68),
    ];
    final cafeCoords = [
      const Offset(0.38, 0.44),
      const Offset(0.66, 0.56),
      const Offset(0.20, 0.58),
    ];
    final trailCoords = [
      const Offset(0.56, 0.20),
      const Offset(0.80, 0.72),
      const Offset(0.28, 0.78),
    ];

    final places = <_MapPlace>[];

    for (var i = 0; i < parks.length; i++) {
      final p = parks[i];
      final pos = parkCoords[i % parkCoords.length];
      places.add(
        _MapPlace(
          id: p.id,
          name: p.name,
          category: _PlaceCategory.park,
          subtitle: '${p.address} • ${p.isOpenNow ? 'Open now' : 'Closed'}',
          rating: p.rating,
          distanceLabel: '${p.distanceKm.toStringAsFixed(1)} km',
          dx: pos.dx,
          dy: pos.dy,
          park: p,
        ),
      );
    }

    for (var i = 0; i < cafes.length; i++) {
      final c = cafes[i];
      final pos = cafeCoords[i % cafeCoords.length];
      places.add(
        _MapPlace(
          id: 'cafe-$i',
          name: c.name,
          category: _PlaceCategory.cafe,
          subtitle: 'Dog-friendly cafe • ${c.tag}',
          rating: c.rating,
          distanceLabel: '${c.distanceKm.toStringAsFixed(1)} km',
          dx: pos.dx,
          dy: pos.dy,
        ),
      );
    }

    for (var i = 0; i < trails.length; i++) {
      final t = trails[i];
      final pos = trailCoords[i % trailCoords.length];
      places.add(
        _MapPlace(
          id: 'trail-$i',
          name: t.name,
          category: _PlaceCategory.trail,
          subtitle:
              '${t.difficulty} trail • ${t.isOffLeash ? 'Off-leash' : 'Leashed'}',
          rating: t.rating,
          distanceLabel: '${t.lengthKm.toStringAsFixed(1)} km',
          dx: pos.dx,
          dy: pos.dy,
        ),
      );
    }

    return places;
  }

  void _handleLocateMe() {
    if (_permissionState == _LocationPermissionState.granted) {
      _mapController.value = Matrix4.identity();
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Centered map on your current location.'),
          duration: Duration(seconds: 2),
        ),
      );
      return;
    }

    setState(() => _permissionState = _LocationPermissionState.granted);
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(
        content: Text('Location permission granted. Map centered.'),
        duration: Duration(seconds: 2),
      ),
    );
  }

  void _openParkDetail(DogPark park) {
    Navigator.of(context).push(
      MaterialPageRoute<void>(
        builder: (_) => ParkDetailScreen(
          park: park,
          isFavorite: widget.parkService.isFavorite(park.id),
          onToggleFavorite: () {
            widget.parkService.toggleFavorite(park.id);
            widget.onFavoritesChanged();
            setState(() {});
          },
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final textTheme = Theme.of(context).textTheme;
    final allPlaces = _buildPlaces();
    final visiblePlaces = _selectedCategory == _PlaceCategory.all
        ? allPlaces
        : allPlaces.where((p) => p.category == _selectedCategory).toList();

    return Scaffold(
      appBar: AppBar(
        title: const Text('Explore Map'),
        actions: [
          IconButton(
            onPressed: _handleLocateMe,
            icon: const Icon(Icons.my_location),
            tooltip: 'Center on my location',
          ),
        ],
      ),
      body: Column(
        children: [
          if (_permissionState == _LocationPermissionState.denied ||
              _permissionState == _LocationPermissionState.permanentlyDenied)
            _PermissionBanner(
              permanentlyDenied:
                  _permissionState == _LocationPermissionState.permanentlyDenied,
              onRetry: _handleLocateMe,
            ),
          SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            padding: const EdgeInsets.symmetric(
              horizontal: AppSpacing.md,
              vertical: AppSpacing.sm,
            ),
            child: Row(
              children: [
                FilterChip(
                  label: const Text('All'),
                  selected: _selectedCategory == _PlaceCategory.all,
                  onSelected: (_) =>
                      setState(() => _selectedCategory = _PlaceCategory.all),
                ),
                const SizedBox(width: AppSpacing.sm),
                FilterChip(
                  label: const Text('Parks'),
                  avatar: const Icon(Icons.park, size: 16),
                  selected: _selectedCategory == _PlaceCategory.park,
                  onSelected: (_) =>
                      setState(() => _selectedCategory = _PlaceCategory.park),
                ),
                const SizedBox(width: AppSpacing.sm),
                FilterChip(
                  label: const Text('Cafes'),
                  avatar: const Icon(Icons.local_cafe, size: 16),
                  selected: _selectedCategory == _PlaceCategory.cafe,
                  onSelected: (_) =>
                      setState(() => _selectedCategory = _PlaceCategory.cafe),
                ),
                const SizedBox(width: AppSpacing.sm),
                FilterChip(
                  label: const Text('Trails'),
                  avatar: const Icon(Icons.terrain, size: 16),
                  selected: _selectedCategory == _PlaceCategory.trail,
                  onSelected: (_) =>
                      setState(() => _selectedCategory = _PlaceCategory.trail),
                ),
              ],
            ),
          ),
          Expanded(
            child: Stack(
              children: [
                InteractiveViewer(
                  transformationController: _mapController,
                  minScale: 0.9,
                  maxScale: 3.0,
                  boundaryMargin: const EdgeInsets.all(60),
                  child: LayoutBuilder(
                    builder: (context, constraints) {
                      final w = constraints.maxWidth;
                      final h = constraints.maxHeight;

                      return Container(
                        width: w,
                        height: h,
                        color: const Color(0xFFEAF2E7),
                        child: Stack(
                          children: [
                            CustomPaint(
                              size: Size(w, h),
                              painter: _ParkMapGridPainter(),
                            ),
                            if (_permissionState ==
                                _LocationPermissionState.granted)
                              Positioned(
                                left: w * 0.50 - 10,
                                top: h * 0.48 - 10,
                                child: Container(
                                  width: 20,
                                  height: 20,
                                  decoration: BoxDecoration(
                                    color: Colors.blue,
                                    shape: BoxShape.circle,
                                    border: Border.all(
                                      color: AppColors.pureWhite,
                                      width: 3,
                                    ),
                                  ),
                                ),
                              ),
                            for (final place in visiblePlaces)
                              Positioned(
                                left: (w * place.dx - 20).clamp(4, w - 44),
                                top: (h * place.dy - 20).clamp(4, h - 44),
                                child: _MapMarker(
                                  place: place,
                                  isSelected: _selectedPlace?.id == place.id,
                                  onTap: () =>
                                      setState(() => _selectedPlace = place),
                                ),
                              ),
                          ],
                        ),
                      );
                    },
                  ),
                ),
                if (_selectedPlace != null)
                  Positioned(
                    left: AppSpacing.md,
                    right: AppSpacing.md,
                    bottom: AppSpacing.md,
                    child: _SelectedPlaceSheet(
                      place: _selectedPlace!,
                      onClose: () => setState(() => _selectedPlace = null),
                      onOpenDetails: _selectedPlace!.park == null
                          ? null
                          : () => _openParkDetail(_selectedPlace!.park!),
                      textTheme: textTheme,
                    ),
                  ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _PermissionBanner extends StatelessWidget {
  const _PermissionBanner({
    required this.permanentlyDenied,
    required this.onRetry,
  });

  final bool permanentlyDenied;
  final VoidCallback onRetry;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.symmetric(
        horizontal: AppSpacing.md,
        vertical: AppSpacing.sm,
      ),
      color: AppColors.warmAmber.withValues(alpha: 0.16),
      child: Row(
        children: [
          const Icon(Icons.location_off_outlined, color: AppColors.earthBark),
          const SizedBox(width: AppSpacing.sm),
          Expanded(
            child: Text(
              permanentlyDenied
                  ? 'Location permission is disabled. Enable it in settings to see your position.'
                  : 'Location permission denied. Tap Retry to allow location access.',
              style: Theme.of(context).textTheme.bodySmall?.copyWith(
                    color: AppColors.earthBark,
                  ),
            ),
          ),
          TextButton(
            onPressed: onRetry,
            child: const Text('Retry'),
          ),
        ],
      ),
    );
  }
}

class _MapMarker extends StatelessWidget {
  const _MapMarker({
    required this.place,
    required this.isSelected,
    required this.onTap,
  });

  final _MapPlace place;
  final bool isSelected;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final size = isSelected ? 46.0 : 38.0;
    return GestureDetector(
      onTap: onTap,
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 180),
        width: size,
        height: size,
        decoration: BoxDecoration(
          color: place.color,
          shape: BoxShape.circle,
          border: Border.all(
            color: AppColors.pureWhite,
            width: isSelected ? 3 : 2,
          ),
          boxShadow: [
            BoxShadow(
              color: Colors.black.withValues(alpha: 0.18),
              blurRadius: isSelected ? 8 : 4,
              offset: const Offset(0, 2),
            ),
          ],
        ),
        child: Icon(
          place.icon,
          color: AppColors.pureWhite,
          size: isSelected ? 22 : 18,
        ),
      ),
    );
  }
}

class _SelectedPlaceSheet extends StatelessWidget {
  const _SelectedPlaceSheet({
    required this.place,
    required this.onClose,
    required this.textTheme,
    this.onOpenDetails,
  });

  final _MapPlace place;
  final VoidCallback onClose;
  final VoidCallback? onOpenDetails;
  final TextTheme textTheme;

  @override
  Widget build(BuildContext context) {
    return Card(
      margin: EdgeInsets.zero,
      elevation: 4,
      child: Padding(
        padding: const EdgeInsets.all(AppSpacing.md),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                CircleAvatar(
                  backgroundColor: place.color.withValues(alpha: 0.14),
                  child: Icon(place.icon, color: place.color),
                ),
                const SizedBox(width: AppSpacing.sm),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(place.name, style: textTheme.titleSmall),
                      Text(place.subtitle, style: textTheme.bodySmall),
                    ],
                  ),
                ),
                IconButton(
                  onPressed: onClose,
                  icon: const Icon(Icons.close, size: 20),
                  tooltip: 'Close',
                ),
              ],
            ),
            const SizedBox(height: AppSpacing.sm),
            Row(
              children: [
                Container(
                  padding:
                      const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                  decoration: BoxDecoration(
                    color: AppColors.sageMint,
                    borderRadius: BorderRadius.circular(AppRadii.pill),
                  ),
                  child: Text(place.categoryLabel, style: textTheme.labelSmall),
                ),
                const SizedBox(width: AppSpacing.sm),
                const Icon(Icons.star, size: 15, color: AppColors.warmAmber),
                const SizedBox(width: 2),
                Text('${place.rating}', style: textTheme.bodySmall),
                const SizedBox(width: AppSpacing.sm),
                Text(place.distanceLabel, style: textTheme.bodySmall),
                const Spacer(),
                if (onOpenDetails != null)
                  ElevatedButton(
                    onPressed: onOpenDetails,
                    style: ElevatedButton.styleFrom(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 14,
                        vertical: 8,
                      ),
                    ),
                    child: const Text('View Details'),
                  ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}

class _ParkMapGridPainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    final roadPaint = Paint()
      ..color = AppColors.pureWhite
      ..strokeWidth = 8
      ..style = PaintingStyle.stroke;

    final minorGridPaint = Paint()
      ..color = const Color(0xFFDCE7D8)
      ..strokeWidth = 1;

    final parkBlobPaint = Paint()
      ..color = const Color(0xFFD2E5CB)
      ..style = PaintingStyle.fill;

    canvas.drawCircle(
      Offset(size.width * 0.25, size.height * 0.30),
      size.width * 0.14,
      parkBlobPaint,
    );
    canvas.drawCircle(
      Offset(size.width * 0.74, size.height * 0.28),
      size.width * 0.12,
      parkBlobPaint,
    );
    canvas.drawCircle(
      Offset(size.width * 0.45, size.height * 0.70),
      size.width * 0.15,
      parkBlobPaint,
    );

    const step = 48.0;
    for (double x = 0; x < size.width; x += step) {
      canvas.drawLine(Offset(x, 0), Offset(x, size.height), minorGridPaint);
    }
    for (double y = 0; y < size.height; y += step) {
      canvas.drawLine(Offset(0, y), Offset(size.width, y), minorGridPaint);
    }

    canvas.drawLine(
      Offset(0, size.height * 0.45),
      Offset(size.width, size.height * 0.40),
      roadPaint,
    );
    canvas.drawLine(
      Offset(size.width * 0.52, 0),
      Offset(size.width * 0.48, size.height),
      roadPaint,
    );
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}
