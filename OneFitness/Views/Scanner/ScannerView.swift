import SwiftUI

struct ScannerView: View {
    @EnvironmentObject var appState: AppState
    @State private var manualBarcode = ""
    @State private var scan: FoodScan?
    @State private var isLoading = false
    @State private var errorMessage: String?
    @State private var lastTriggered: String?

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing: 16) {
                    BarcodeScannerView { code in
                        if code != lastTriggered {
                            lastTriggered = code
                            Task { await lookup(code) }
                        }
                    }
                    .frame(height: 280)
                    .clipShape(RoundedRectangle(cornerRadius: 16))
                    .padding(.horizontal)

                    HStack {
                        TextField("Or enter barcode", text: $manualBarcode)
                            .textFieldStyle(.roundedBorder)
                            .keyboardType(.numberPad)
                        Button("Look up") {
                            Task { await lookup(manualBarcode) }
                        }
                        .disabled(manualBarcode.isEmpty || isLoading)
                    }
                    .padding(.horizontal)

                    if isLoading {
                        ProgressView().padding()
                    }
                    if let scan {
                        ScanResultView(scan: scan)
                    }
                    if let errorMessage {
                        Text(errorMessage)
                            .foregroundStyle(.red)
                            .font(.callout)
                            .padding(.horizontal)
                    }
                }
                .padding(.vertical)
            }
            .navigationTitle("Healthy or Not")
        }
    }

    private func lookup(_ barcode: String) async {
        guard !barcode.isEmpty else { return }
        isLoading = true
        errorMessage = nil
        do {
            let result = try await OpenFoodFactsService().lookup(barcode: barcode)
            scan = result
            appState.streaks.checkIn(.dailyScan)
            if result.healthScore == .healthy {
                appState.streaks.checkIn(.healthyChoice)
            }
        } catch {
            errorMessage = (error as? LocalizedError)?.errorDescription ?? "Couldn't look that up."
            scan = nil
        }
        isLoading = false
    }
}
