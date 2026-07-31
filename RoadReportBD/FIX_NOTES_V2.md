# RoadReportBD Real World Ready v2 - Fix Notes

This patch fixes two issues found during live testing:

1. Approved status appeared as Pending in the mobile app when an older bundle or unknown status value was used.
   - Added status normalization in the frontend.
   - Added robust approved/rejected/in-progress/resolved status mapping.

2. Report photos were not displayed in the mobile report list.
   - Mobile report cards now show uploaded photo thumbnails.
   - Admin dashboard report photos are clickable and open in a new tab.
   - Backend now requires a photo file during report submission, preventing reports from being saved without evidence.

After applying this version, restart both backend and Expo with clear cache.
