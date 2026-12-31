import 'package:material_ui/material_ui.dart';

import '../models/dog_park.dart';
import 'amenity_chip.dart';

class ParkCard extends StatelessWidget {
  const ParkCard({
    super.key,
    required this.park,
    required this.isFavorite,
    required this.onTap,
    required this.onToggleFavorite,
  });

  final DogPark park;
  final bool isFavorite;
  final VoidCallback onTap;
  final VoidCallback onToggleFavorite;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final colorScheme = theme.colorScheme;

    return Card(
      margin: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
      clipBehavior: Clip.antiAlias,
      child: InkWell(
        onTap: onTap,
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          park.name,
                          style: theme.textTheme.titleMedium?.copyWith(
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                        const SizedBox(height: 4),
                        Text(
                          park.address,
                          style: theme.textTheme.bodySmall?.copyWith(
                            color: colorScheme.onSurfaceVariant,
                          ),
                        ),
                      ],
                    ),
                  ),
                  IconButton(
                    onPressed: onToggleFavorite,
                    icon: Icon(
                      isFavorite ? Icons.favorite : Icons.favorite_border,
                      color: isFavorite ? Colors.red : colorScheme.onSurfaceVariant,
                    ),
                    tooltip: isFavorite ? 'Remove favorite' : 'Save favorite',
                  ),
                ],
              ),
              const SizedBox(height: 8),
              Row(
                children: [
                  const Icon(Icons.star, size: 16, color: Colors.amber),
                  const SizedBox(width: 4),
                  Text('${park.rating} (${park.reviewCount})'),
                  const SizedBox(width: 12),
                  const Icon(Icons.place_outlined, size: 16),
                  const SizedBox(width: 2),
                  Text('${park.distanceKm.toStringAsFixed(1)} km'),
                  const Spacer(),
                  Text(
                    park.isOpenNow ? 'Open now' : 'Closed',
                    style: theme.textTheme.labelMedium?.copyWith(
                      color: park.isOpenNow ? Colors.green.shade700 : colorScheme.error,
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 12),
              Wrap(
                spacing: 8,
                runSpacing: 6,
                children: [
                  AmenityChip(
                    label: park.fencingStatus.label,
                    icon: Icons.fence,
                  ),
                  AmenityChip(
                    label: park.waterAccessStatus.label,
                    icon: Icons.water_drop_outlined,
                  ),
                  ...park.amenities
                      .take(1)
                      .map((amenity) => AmenityChip(label: amenity)),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }
}
