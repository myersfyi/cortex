import Foundation
import HealthKit

@MainActor
final class HealthKitService: ObservableObject {
    @Published var steps: Int = 0
    @Published var activeKcal: Int = 0
    @Published var exerciseMinutes: Int = 0
    @Published var authorized: Bool = false

    private let store = HKHealthStore()

    private var readTypes: Set<HKObjectType> {
        var types: Set<HKObjectType> = []
        if let s = HKObjectType.quantityType(forIdentifier: .stepCount)            { types.insert(s) }
        if let e = HKObjectType.quantityType(forIdentifier: .activeEnergyBurned)   { types.insert(e) }
        if let m = HKObjectType.quantityType(forIdentifier: .appleExerciseTime)    { types.insert(m) }
        return types
    }

    func requestAuthorization() async {
        guard HKHealthStore.isHealthDataAvailable() else { return }
        do {
            try await store.requestAuthorization(toShare: [], read: readTypes)
            authorized = true
            await refreshToday()
        } catch {
            authorized = false
        }
    }

    func refreshToday() async {
        async let s = sumToday(.stepCount, unit: .count())
        async let e = sumToday(.activeEnergyBurned, unit: .kilocalorie())
        async let m = sumToday(.appleExerciseTime, unit: .minute())
        steps = Int(await s)
        activeKcal = Int(await e)
        exerciseMinutes = Int(await m)
    }

    private func sumToday(_ id: HKQuantityTypeIdentifier, unit: HKUnit) async -> Double {
        guard let type = HKObjectType.quantityType(forIdentifier: id) else { return 0 }
        let start = Calendar.current.startOfDay(for: Date())
        let predicate = HKQuery.predicateForSamples(withStart: start, end: Date())
        return await withCheckedContinuation { cont in
            let query = HKStatisticsQuery(
                quantityType: type,
                quantitySamplePredicate: predicate,
                options: .cumulativeSum
            ) { _, stats, _ in
                cont.resume(returning: stats?.sumQuantity()?.doubleValue(for: unit) ?? 0)
            }
            store.execute(query)
        }
    }
}
