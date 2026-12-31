import 'package:material_ui/material_ui.dart';

import '../theme/app_theme.dart';

class _ParkReport {
  const _ParkReport({
    required this.parkName,
    required this.issue,
    required this.timeAgo,
    required this.status,
  });

  final String parkName;
  final String issue;
  final String timeAgo;
  final String status;
}

class ReportsScreen extends StatefulWidget {
  const ReportsScreen({super.key});

  @override
  State<ReportsScreen> createState() => _ReportsScreenState();
}

class _ReportsScreenState extends State<ReportsScreen> {
  final List<_ParkReport> _reports = [
    const _ParkReport(
      parkName: 'Green Valley Dog Park',
      issue: 'Water bowl station refilled and clean',
      timeAgo: '2h ago',
      status: 'Good',
    ),
    const _ParkReport(
      parkName: 'Lakeside Paw Commons',
      issue: 'South gate latch slightly loose',
      timeAgo: '1d ago',
      status: 'Caution',
    ),
    const _ParkReport(
      parkName: 'Maple Grove Run',
      issue: 'Fresh mulch added in small dog area',
      timeAgo: '2d ago',
      status: 'Good',
    ),
  ];

  void _addSampleReport() {
    setState(() {
      _reports.insert(
        0,
        const _ParkReport(
          parkName: 'Green Valley Dog Park',
          issue: 'Crowd is light, grass is dry and clean',
          timeAgo: 'Just now',
          status: 'Good',
        ),
      );
    });
  }

  @override
  Widget build(BuildContext context) {
    final textTheme = Theme.of(context).textTheme;

    return Scaffold(
      appBar: AppBar(title: const Text('Reports')),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: _addSampleReport,
        backgroundColor: AppColors.forestGreen,
        foregroundColor: AppColors.pureWhite,
        icon: const Icon(Icons.add_comment_outlined),
        label: const Text('Add Report'),
      ),
      body: ListView.builder(
        padding: const EdgeInsets.only(
          top: AppSpacing.sm,
          bottom: AppSpacing.xl * 2,
        ),
        itemCount: _reports.length,
        itemBuilder: (context, index) {
          final report = _reports[index];
          final isGood = report.status == 'Good';
          return Card(
            child: ListTile(
              leading: CircleAvatar(
                backgroundColor: isGood
                    ? AppColors.sageMint
                    : AppColors.warmAmber.withValues(alpha: 0.2),
                child: Icon(
                  isGood ? Icons.check_circle_outline : Icons.warning_amber_rounded,
                  color: isGood ? AppColors.forestGreen : AppColors.warmAmber,
                ),
              ),
              title: Text(report.parkName, style: textTheme.titleSmall),
              subtitle: Text(
                '${report.issue}\n${report.timeAgo}',
                style: textTheme.bodySmall,
              ),
              isThreeLine: true,
              trailing: Text(
                report.status,
                style: textTheme.labelSmall?.copyWith(
                  color: isGood ? AppColors.forestGreen : AppColors.warmAmber,
                  fontWeight: FontWeight.w700,
                ),
              ),
            ),
          );
        },
      ),
    );
  }
}
