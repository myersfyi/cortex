import Foundation

struct OpenFoodFactsService {
    enum LookupError: Error, LocalizedError {
        case notFound
        case malformed

        var errorDescription: String? {
            switch self {
            case .notFound:  return "Couldn't find that product."
            case .malformed: return "The product data was unreadable."
            }
        }
    }

    func lookup(barcode: String) async throws -> FoodScan {
        let trimmed = barcode.trimmingCharacters(in: .whitespacesAndNewlines)
        guard let url = URL(string: "https://world.openfoodfacts.org/api/v2/product/\(trimmed).json") else {
            throw LookupError.malformed
        }

        let (data, _) = try await URLSession.shared.data(from: url)
        let response = try JSONDecoder().decode(OFFResponse.self, from: data)
        guard response.status == 1, let product = response.product else { throw LookupError.notFound }

        let n = product.nutriments
        let sodiumMg = (n?.sodium_serving ?? 0) * 1000  // OFF reports sodium in grams per serving
        let score = HealthScorer.score(
            sugarG:   n?.sugars_serving ?? 0,
            sodiumMg: sodiumMg,
            fiberG:   n?.fiber_serving ?? 0,
            satFatG:  n?.saturatedFat_serving ?? 0
        )

        return FoodScan(
            id: UUID(),
            scannedAt: Date(),
            barcode: trimmed,
            productName: product.product_name?.nilIfBlank ?? "Unknown product",
            brand: product.brands?.nilIfBlank,
            calories: Int(n?.energyKcal_serving ?? 0),
            sugarG:   n?.sugars_serving ?? 0,
            sodiumMg: sodiumMg,
            fiberG:   n?.fiber_serving ?? 0,
            proteinG: n?.proteins_serving ?? 0,
            satFatG:  n?.saturatedFat_serving ?? 0,
            healthScore: score
        )
    }
}

private struct OFFResponse: Decodable {
    let status: Int
    let product: OFFProduct?
}

private struct OFFProduct: Decodable {
    let product_name: String?
    let brands: String?
    let nutriments: OFFNutriments?
}

private struct OFFNutriments: Decodable {
    let energyKcal_serving: Double?
    let sugars_serving: Double?
    let sodium_serving: Double?
    let fiber_serving: Double?
    let proteins_serving: Double?
    let saturatedFat_serving: Double?

    enum CodingKeys: String, CodingKey {
        case energyKcal_serving   = "energy-kcal_serving"
        case sugars_serving       = "sugars_serving"
        case sodium_serving       = "sodium_serving"
        case fiber_serving        = "fiber_serving"
        case proteins_serving     = "proteins_serving"
        case saturatedFat_serving = "saturated-fat_serving"
    }
}

private extension String {
    var nilIfBlank: String? { trimmingCharacters(in: .whitespaces).isEmpty ? nil : self }
}
