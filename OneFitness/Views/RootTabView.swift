import SwiftUI

struct RootTabView: View {
    var body: some View {
        TabView {
            ScannerView()
                .tabItem { Label("Scan", systemImage: "barcode.viewfinder") }

            ActivityView()
                .tabItem { Label("Activity", systemImage: "figure.run") }

            StreaksView()
                .tabItem { Label("Streaks", systemImage: "flame.fill") }

            GymFinderView()
                .tabItem { Label("Gyms", systemImage: "mappin.and.ellipse") }

            BuddyChatView()
                .tabItem { Label("Buddy", systemImage: "pawprint.fill") }
        }
    }
}
