import XCTest
@testable import OneFitness

final class StreakStoreTests: XCTestCase {
    func testFirstCheckIn_setsCurrentToOne() {
        let store = StreakStore()
        let day = makeDay(2026, 5, 6)
        store.checkIn(.dailyScan, on: day)
        XCTAssertEqual(streak(.dailyScan, store).current, 1)
        XCTAssertEqual(streak(.dailyScan, store).best, 1)
    }

    func testSameDayCheckIn_isIdempotent() {
        let store = StreakStore()
        let day = makeDay(2026, 5, 6)
        store.checkIn(.dailyScan, on: day)
        store.checkIn(.dailyScan, on: day)
        XCTAssertEqual(streak(.dailyScan, store).current, 1)
    }

    func testConsecutiveDays_increment() {
        let store = StreakStore()
        store.checkIn(.workout, on: makeDay(2026, 5, 6))
        store.checkIn(.workout, on: makeDay(2026, 5, 7))
        store.checkIn(.workout, on: makeDay(2026, 5, 8))
        XCTAssertEqual(streak(.workout, store).current, 3)
        XCTAssertEqual(streak(.workout, store).best, 3)
    }

    func testMissedDay_resetsToOne_butKeepsBest() {
        let store = StreakStore()
        store.checkIn(.workout, on: makeDay(2026, 5, 1))
        store.checkIn(.workout, on: makeDay(2026, 5, 2))
        store.checkIn(.workout, on: makeDay(2026, 5, 3))
        // skip the 4th
        store.checkIn(.workout, on: makeDay(2026, 5, 5))
        XCTAssertEqual(streak(.workout, store).current, 1)
        XCTAssertEqual(streak(.workout, store).best, 3)
    }

    // MARK: helpers

    private func streak(_ kind: StreakKind, _ store: StreakStore) -> Streak {
        store.streaks.first { $0.kind == kind }!
    }

    private func makeDay(_ y: Int, _ m: Int, _ d: Int) -> Date {
        var c = DateComponents(); c.year = y; c.month = m; c.day = d; c.hour = 12
        return Calendar(identifier: .gregorian).date(from: c)!
    }
}
