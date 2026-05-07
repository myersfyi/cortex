import XCTest
@testable import OneFitness

final class HealthScorerTests: XCTestCase {
    func testApple_isHealthy() {
        let s = HealthScorer.score(sugarG: 10, sodiumMg: 0, fiberG: 4, satFatG: 0)
        XCTAssertEqual(s, .healthy) // mild sugar, fibre bonus → net 0
    }

    func testCandy_isUnhealthy() {
        let s = HealthScorer.score(sugarG: 25, sodiumMg: 50, fiberG: 0, satFatG: 6)
        XCTAssertEqual(s, .unhealthy)
    }

    func testInstantNoodles_isUnhealthy() {
        let s = HealthScorer.score(sugarG: 2, sodiumMg: 1500, fiberG: 1, satFatG: 8)
        XCTAssertEqual(s, .unhealthy)
    }

    func testGreekYogurt_isHealthy() {
        let s = HealthScorer.score(sugarG: 6, sodiumMg: 60, fiberG: 0, satFatG: 1)
        XCTAssertEqual(s, .healthy)
    }

    func testBorderline_isOkay() {
        let s = HealthScorer.score(sugarG: 12, sodiumMg: 350, fiberG: 0, satFatG: 0)
        XCTAssertEqual(s, .okay) // 1 + 1 = 2 net → okay
    }
}
