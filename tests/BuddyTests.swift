import XCTest
@testable import OneFitness

final class BuddyTests: XCTestCase {
    func testEveryBuddyHasUniquePersonalityCopy() {
        let prompts = Buddy.allCases.map { $0.systemPrompt }
        XCTAssertEqual(Set(prompts).count, Buddy.allCases.count)
    }

    func testEmojiAndPersonalityAreNonEmpty() {
        for buddy in Buddy.allCases {
            XCTAssertFalse(buddy.emoji.isEmpty)
            XCTAssertFalse(buddy.personality.isEmpty)
            XCTAssertTrue(buddy.systemPrompt.contains(buddy.displayName))
        }
    }
}
