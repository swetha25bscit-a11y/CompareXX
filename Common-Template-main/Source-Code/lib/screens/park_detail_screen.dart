import 'package:material_ui/material_ui.dart';

import '../models/dog_park.dart';
import '../theme/app_theme.dart';
import '../widgets/amenity_chip.dart';

class ParkDetailScreen extends StatefulWidget {
  const ParkDetailScreen({
    super.key,
    required this.park,
    required this.isFavorite,
    required this.onToggleFavorite,
  });

  final DogPark park;
  final bool isFavorite;
  final VoidCallback onToggleFavorite;

  @override
  State<ParkDetailScreen> createState() => _ParkDetailScreenState();
}

class _ParkDetailScreenState extends State<ParkDetailScreen> {
  final PageController _photoController = PageController();
  late bool _isFavorite;
  int _photoIndex = 0;

  @override
  void initState() {
    super.initState();
    _isFavorite = widget.isFavorite;
  }

  @override
  void dispose() {
    _photoController.dispose();
    super.dispose();
  }

  void _handleToggleFavorite() {
    widget.onToggleFavorite();
    setState(() => _isFavorite = !_isFavorite);
  }

  void _showDirections() {
    final park = widget.park;
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(
          'Directions to ${park.name} (${park.latitude.toStringAsFixed(4)}, ${park.longitude.toStringAsFixed(4)})',
        ),
        duration: const Duration(seconds: 3),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final textTheme = theme.textTheme;
    final park = widget.park;

    const photoSlides = [
      (icon: Icons.park, label: 'Main Play Lawn', color: AppColors.forestGreen),
      (icon: Icons.fence, label: 'Fenced Dog Area', color: AppColors.leafGreen),
      (icon: Icons.water_drop, label: 'Water & Shade Zone', color: Color(0xFF3A7D5C)),
    ];

    return Scaffold(
      appBar: AppBar(
        title: Text(park.name),
        actions: [
          IconButton(
            onPressed: _handleToggleFavorite,
            icon: Icon(
              _isFavorite ? Icons.favorite : Icons.favorite_border,
              color: _isFavorite ? Colors.red : null,
            ),
            tooltip: _isFavorite ? 'Remove favorite' : 'Save favorite',
          ),
        ],
      ),
      bottomNavigationBar: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(AppSpacing.md),
          child: SizedBox(
            width: double.infinity,
            child: ElevatedButton.icon(
              onPressed: _showDirections,
              icon: const Icon(Icons.directions),
              label: const Text('Get Directions'),
            ),
          ),
        ),
      ),
      body: ListView(
        padding: const EdgeInsets.only(bottom: AppSpacing.lg),
        children: [
          SizedBox(
            height: 210,
            child: PageView.builder(
              controller: _photoController,
              itemCount: photoSlides.length,
              onPageChanged: (index) => setState(() => _photoIndex = index),
              itemBuilder: (context, index) {
                final slide = photoSlides[index];
                return Container(
                  margin: const EdgeInsets.fromLTRB(
                    AppSpacing.md,
                    AppSpacing.sm,
                    AppSpacing.md,
                    AppSpacing.xs,
                  ),
                  decoration: BoxDecoration(
                    color: slide.color,
                    borderRadius: BorderRadius.circular(AppRadii.md),
                  ),
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Icon(slide.icon, size: 64, color: AppColors.pureWhite),
                      const SizedBox(height: AppSpacing.sm),
                      Text(
                        slide.label,
                        style: textTheme.titleMedium?.copyWith(
                          color: AppColors.pureWhite,
                        ),
                      ),
                    ],
                  ),
                );
              },
            ),
          ),
          Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: List.generate(
              photoSlides.length,
              (index) => Container(
                width: _photoIndex == index ? 20 : 8,
                height: 8,
                margin: const EdgeInsets.symmetric(horizontal: 3, vertical: 6),
                decoration: BoxDecoration(
                  color: _photoIndex == index
                      ? AppColors.forestGreen
                      : AppColors.softStone,
                  borderRadius: BorderRadius.circular(AppRadii.pill),
                ),
              ),
            ),
          ),
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: AppSpacing.md),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const SizedBox(height: AppSpacing.sm),
                Row(
                  children: [
                    Expanded(
                      child: Text(park.name, style: textTheme.headlineSmall),
                    ),
                    Container(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 10,
                        vertical: 4,
                      ),
                      decoration: BoxDecoration(
                        color: park.isOpenNow
                            ? AppColors.sageMint
                            : theme.colorScheme.error.withValues(alpha: 0.12),
                        borderRadius: BorderRadius.circular(AppRadii.pill),
                      ),
                      child: Text(
                        park.isOpenNow ? 'Open now' : 'Closed',
                        style: textTheme.labelSmall?.copyWith(
                          color: park.isOpenNow
                              ? AppColors.forestGreen
                              : theme.colorScheme.error,
                          fontWeight: FontWeight.w700,
                        ),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: AppSpacing.xs),
                Row(
                  children: [
                    const Icon(Icons.star, color: AppColors.warmAmber, size: 18),
                    const SizedBox(width: 4),
                    Text(
                      '${park.rating} (${park.reviewCount} reviews)',
                      style: textTheme.titleSmall,
                    ),
                    const SizedBox(width: AppSpacing.md),
                    const Icon(Icons.place_outlined, size: 16),
                    const SizedBox(width: 2),
                    Text('${park.distanceKm.toStringAsFixed(1)} km away'),
                  ],
                ),
                const SizedBox(height: AppSpacing.md),
                Card(
                  margin: EdgeInsets.zero,
                  child: Column(
                    children: [
                      ListTile(
                        leading: const Icon(Icons.location_on_outlined),
                        title: const Text('Address'),
                        subtitle: Text(park.address),
                      ),
                      const Divider(height: 1),
                      ListTile(
                        leading: const Icon(Icons.schedule),
                        title: const Text('Opening Hours'),
                        subtitle: Text(park.openingHours),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: AppSpacing.md),
                Text('About', style: textTheme.titleMedium),
                const SizedBox(height: AppSpacing.xs),
                Text(park.description, style: textTheme.bodyMedium),
                const SizedBox(height: AppSpacing.md),
                Text('Available Facilities', style: textTheme.titleMedium),
                const SizedBox(height: AppSpacing.sm),
                Wrap(
                  spacing: AppSpacing.sm,
                  runSpacing: AppSpacing.sm,
                  children: park.amenities
                      .map((a) => AmenityChip(label: a))
                      .toList(),
                ),
                const SizedBox(height: AppSpacing.md),
                Card(
                  margin: EdgeInsets.zero,
                  child: Column(
                    children: [
                      ListTile(
                        leading: Icon(
                          Icons.fence,
                          color: park.fencingStatus == FencingStatus.fenced
                              ? AppColors.forestGreen
                              : park.fencingStatus == FencingStatus.partiallyFenced
                                  ? AppColors.warmAmber
                                  : AppColors.mutedMoss,
                        ),
                        title: Text(
                          'Fenced Area: ${park.fencingStatus.label}',
                        ),
                        subtitle: Text(
                          park.fencingStatus == FencingStatus.fenced &&
                                  park.hasSmallDogArea
                              ? 'Fully fenced with a separate small-dog area.'
                              : park.fencingStatus.description,
                        ),
                      ),
                      const Divider(height: 1),
                      ListTile(
                        leading: Icon(
                          Icons.water_drop_outlined,
                          color: park.waterAccessStatus ==
                                  WaterAccessStatus.available
                              ? AppColors.forestGreen
                              : park.waterAccessStatus ==
                                      WaterAccessStatus.limited
                                  ? AppColors.warmAmber
                                  : AppColors.mutedMoss,
                        ),
                        title: Text(
                          'Water Access: ${park.waterAccessStatus.label}',
                        ),
                        subtitle: Text(
                          '${park.waterFacility} — ${park.waterAccessStatus.description}',
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: AppSpacing.md),
                Text('Dog Rules', style: textTheme.titleMedium),
                const SizedBox(height: AppSpacing.xs),
                const Card(
                  margin: EdgeInsets.zero,
                  child: Padding(
                    padding: EdgeInsets.all(AppSpacing.md),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        _RuleRow(text: 'Keep dogs leashed outside fenced play zones.'),
                        SizedBox(height: 6),
                        _RuleRow(text: 'Clean up after your dog using waste bins.'),
                        SizedBox(height: 6),
                        _RuleRow(text: 'Dogs must be vaccinated and supervised at all times.'),
                        SizedBox(height: 6),
                        _RuleRow(text: 'Use the small-dog area for smaller breeds when available.'),
                      ],
                    ),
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

class _RuleRow extends StatelessWidget {
  const _RuleRow({required this.text});

  final String text;

  @override
  Widget build(BuildContext context) {
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Icon(
          Icons.check_circle_outline,
          size: 18,
          color: AppColors.forestGreen,
        ),
        const SizedBox(width: AppSpacing.sm),
        Expanded(
          child: Text(text, style: Theme.of(context).textTheme.bodyMedium),
        ),
      ],
    );
  }
}
