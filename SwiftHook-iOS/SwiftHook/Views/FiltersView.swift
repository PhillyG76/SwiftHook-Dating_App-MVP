import SwiftUI

struct FiltersView: View {
    @EnvironmentObject var viewModel: AppViewModel
    @Environment(\.dismiss) private var dismiss
    
    @State private var distanceMi: Double
    @State private var ageMin: Int
    @State private var ageMax: Int
    @State private var onlineOnly: Bool
    
    init() {
        // Initialize with current filter values
        let filters = Filters()
        _distanceMi = State(initialValue: filters.distanceMi)
        _ageMin = State(initialValue: filters.ageMin)
        _ageMax = State(initialValue: filters.ageMax)
        _onlineOnly = State(initialValue: filters.onlineOnly)
    }
    
    var body: some View {
        NavigationView {
            Form {
                Section(header: Text("Distance")) {
                    VStack(alignment: .leading) {
                        Text("Up to \(Int(distanceMi)) miles away")
                            .font(.headline)
                        
                        Slider(value: $distanceMi, in: 5...100, step: 5) {
                            Text("Distance")
                        }
                        
                        HStack {
                            Text("5 mi")
                                .font(.caption)
                                .foregroundColor(.secondary)
                            Spacer()
                            Text("100 mi")
                                .font(.caption)
                                .foregroundColor(.secondary)
                        }
                    }
                    .padding(.vertical, 5)
                }
                
                Section(header: Text("Age Range")) {
                    VStack(alignment: .leading) {
                        Text("Ages \(ageMin) - \(ageMax)")
                            .font(.headline)
                        
                        HStack {
                            Text("Min")
                            Picker("Minimum Age", selection: $ageMin) {
                                ForEach(18...65, id: \.self) { age in
                                    Text("\(age)").tag(age)
                                }
                            }
                            .pickerStyle(.wheel)
                            .frame(maxWidth: 80)
                            .clipped()
                            
                            Text("Max")
                            Picker("Maximum Age", selection: $ageMax) {
                                ForEach(ageMin...99, id: \.self) { age in
                                    Text("\(age)").tag(age)
                                }
                            }
                            .pickerStyle(.wheel)
                            .frame(maxWidth: 80)
                            .clipped()
                        }
                    }
                }
                
                Section(header: Text("Availability")) {
                    Toggle("Online Now", isOn: $onlineOnly)
                }
                
                Section {
                    Button("Apply Filters") {
                        applyFilters()
                    }
                    .frame(maxWidth: .infinity)
                    .buttonStyle(.borderedProminent)
                    
                    Button("Reset to Default") {
                        resetFilters()
                    }
                    .frame(maxWidth: .infinity)
                    .foregroundColor(.secondary)
                }
            }
            .navigationTitle("Filters")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .navigationBarLeading) {
                    Button("Cancel") {
                        dismiss()
                    }
                }
                
                ToolbarItem(placement: .navigationBarTrailing) {
                    Button("Done") {
                        applyFilters()
                    }
                }
            }
        }
        .onAppear {
            // Load current filters from view model
            distanceMi = viewModel.filters.distanceMi
            ageMin = viewModel.filters.ageMin
            ageMax = viewModel.filters.ageMax
            onlineOnly = viewModel.filters.onlineOnly
        }
    }
    
    private func applyFilters() {
        viewModel.filters.distanceMi = distanceMi
        viewModel.filters.ageMin = ageMin
        viewModel.filters.ageMax = ageMax
        viewModel.filters.onlineOnly = onlineOnly
        
        viewModel.explore() // Refresh with new filters
        dismiss()
    }
    
    private func resetFilters() {
        let defaultFilters = Filters()
        distanceMi = defaultFilters.distanceMi
        ageMin = defaultFilters.ageMin
        ageMax = defaultFilters.ageMax
        onlineOnly = defaultFilters.onlineOnly
    }
}

#Preview {
    FiltersView()
        .environmentObject(AppViewModel())
}