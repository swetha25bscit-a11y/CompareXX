import 'package:material_ui/material_ui.dart';

import '../models/dog_park.dart';
import '../services/park_service.dart';
import '../widgets/park_card.dart';
import 'park_detail_screen.dart';

class FavoritesScreen extends StatelessWidget {
  const FavoritesScreen({
    super.key,
    required this.parkService,
    required this.onFavoritesChanged,
  });

  final ParkService parkService;
  final VoidCallback onFavoritesChanged;

  void _openParkDetail(BuildContext context, DogPark park) {
    Navigator.of(context).push(
      MaterialPageRoute<void>(
        builder: (_) => ParkDetailScreen(
          park: park,
          isFavorite: parkService.isFavorite(park.id),
          onToggleFavorite: () {
            parkService.toggleFavorite(park.id);
            onFavoritesChanged();
          },
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final favorites = parkService.getFavoriteParks();

    return Scaffold(
      appBar: AppBar(
        title: const Text('Saved Parks'),
      ),
      body: favorites.isEmpty
          ? const Center(
              child: Text('No saved parks yet. Tap the heart icon to save one.'),
            )
          : ListView.builder(
              itemCount: favorites.length,
              itemBuilder: (context, index) {
                final park = favorites[index];
                return ParkCard(
                  park: park,
                  isFavorite: true,
                  onTap: () => _openParkDetail(context, park),
                  onToggleFavorite: () {
                    parkService.toggleFavorite(park.id);
                    onFavoritesChanged();
                  },
                );
              },
            ),
    );
  }
}
