import SwiftUI

struct ScanResultView: View {
    let scan: FoodScan

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack(alignment: .top) {
                Text(scan.healthScore.emoji)
                    .font(.system(size: 44))
                VStack(alignment: .leading, spacing: 2) {
                    Text(scan.productName)
                        .font(.headline)
                    if let brand = scan.brand {
                        Text(brand).foregroundStyle(.secondary)
                    }
                    Text(scan.healthScore.label)
                        .font(.title3.bold())
                        .padding(.top, 4)
                }
                Spacer()
            }

            Divider()

            HStack(spacing: 14) {
                Stat(label: "kcal",   value: "\(scan.calories)")
                Stat(label: "Sugar",  value: "\(Int(scan.sugarG))g")
                Stat(label: "Sodium", value: "\(Int(scan.sodiumMg))mg")
                Stat(label: "Fiber",  value: "\(Int(scan.fiberG))g")
                Stat(label: "Protein", value: "\(Int(scan.proteinG))g")
            }
        }
        .padding()
        .background(.thinMaterial, in: RoundedRectangle(cornerRadius: 16))
        .padding(.horizontal)
    }
}

private struct Stat: View {
    let label: String
    let value: String
    var body: some View {
        VStack(spacing: 2) {
            Text(value).font(.headline)
            Text(label).font(.caption).foregroundStyle(.secondary)
        }
        .frame(maxWidth: .infinity)
    }
}
