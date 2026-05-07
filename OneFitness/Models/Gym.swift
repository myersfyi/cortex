import Foundation
import CoreLocation

struct Gym: Identifiable, Hashable {
    let id: UUID
    let name: String
    let address: String
    let phone: String?
    let coordinate: CLLocationCoordinate2D

    static func == (lhs: Gym, rhs: Gym) -> Bool { lhs.id == rhs.id }
    func hash(into hasher: inout Hasher) { hasher.combine(id) }
}
