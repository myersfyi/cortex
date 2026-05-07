import Foundation
import MapKit

struct GymFinderService {
    func search(near query: String) async throws -> [Gym] {
        let trimmed = query.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmed.isEmpty else { return [] }

        let placemarks = try await CLGeocoder().geocodeAddressString(trimmed)
        guard let location = placemarks.first?.location else { return [] }

        let request = MKLocalSearch.Request()
        request.naturalLanguageQuery = "gym fitness"
        request.region = MKCoordinateRegion(
            center: location.coordinate,
            latitudinalMeters: 10_000,
            longitudinalMeters: 10_000
        )
        let response = try await MKLocalSearch(request: request).start()

        return response.mapItems.map { item in
            let parts = [item.placemark.thoroughfare, item.placemark.locality, item.placemark.administrativeArea]
                .compactMap { $0 }
            return Gym(
                id: UUID(),
                name: item.name ?? "Unnamed gym",
                address: parts.joined(separator: ", "),
                phone: item.phoneNumber,
                coordinate: item.placemark.coordinate
            )
        }
    }
}
