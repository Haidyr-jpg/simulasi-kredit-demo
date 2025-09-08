# Loan Product Templates Summary

## Overview
This document summarizes the comprehensive loan product templates created based on the vehicle loan calculation sheet. The templates provide pre-configured loan calculations with realistic parameters, insurance calculations, and multiple tenor options.

## 🚗 Vehicle Loan Template

### **Template Description**
Comprehensive vehicle loan calculation with insurance, fees, and multiple tenor options (12, 24, 36 months) based on the provided calculation sheet.

### **Key Features**
- **Multi-tenor Support**: 12, 24, and 36-month loan terms
- **Insurance Integration**: Vehicle insurance rates based on tenor
- **Fee Structure**: Comprehensive fee breakdown (administration, fiducia, BPKB, policy)
- **Provision Calculation**: Dynamic provision rates based on tenor
- **First Payment Calculation**: Complete first payment breakdown
- **Sub-disbursement Tracking**: Amount disbursed to dealer

### **Input Parameters**
1. **Vehicle Price (OTR)**: Rp 467,500,000 (On The Road price)
2. **Down Payment (%)**: 10% (0.10)
3. **Vehicle Year**: 2025
4. **Credit Score**: 720 (300-850 range)
5. **Monthly Income**: Rp 15,000,000

### **Fixed Variables**
1. **Base Interest Rate**: 9% (0.09)
2. **Risk Adjustment Factor**: 0.0001
3. **Administration Fee**: Rp 4,000,000
4. **Fiducia Fee**: Rp 550,000
5. **BPKB Blocking Fee**: Rp 500,000
6. **Policy Fee**: Rp 60,000

### **Data Source Parameters**
1. **Insurance Rate**: Dynamic calculation based on tenor
   - 12 months: 1.37%
   - 24 months: 1.81%
   - 36 months: 2.17%

2. **Provision Rate**: Dynamic calculation based on tenor
   - 12 months: 0.5%
   - 24 months: 1.25%
   - 36 months: 1.5%

3. **Flat Interest Rate**: Risk-adjusted rate based on credit score and tenor

### **Key Calculations**
- **Down Payment Amount**: Vehicle Price × Down Payment %
- **Loan Amount**: Vehicle Price - Down Payment Amount
- **Vehicle Insurance**: Vehicle Price × Insurance Rate (by tenor)
- **Provision**: Loan Amount × Provision Rate (by tenor)
- **Monthly Payments**: PMT calculation with effective rates
- **Total First Payment**: Sum of all fees and down payment
- **Sub-disbursement**: Vehicle Price - Total First Payment
- **LTV**: (Loan Amount / Vehicle Price) × 100

### **Sample Results (12-month tenor)**
- **Monthly Payment**: Rp 36,108,000
- **Total First Payment**: Rp 60,375,000
- **Sub-disbursement to Dealer**: Rp 407,125,000
- **LTV**: 90.00%

---

## 🏍️ Motorcycle Loan Template

### **Template Description**
Simplified motorcycle loan calculation with streamlined insurance and fee structure.

### **Key Features**
- **Simplified Structure**: Streamlined for motorcycle financing
- **Higher Down Payment**: 15% minimum down payment
- **Simplified Insurance**: Single insurance rate
- **Reduced Fees**: Lower administration and processing fees

### **Input Parameters**
1. **Motorcycle Price (OTR)**: Rp 25,000,000
2. **Down Payment (%)**: 15% (0.15)
3. **Credit Score**: 700

### **Fixed Variables**
1. **Base Interest Rate**: 12% (0.12)
2. **Insurance Rate**: 2%
3. **Administration Fee**: Rp 1,000,000

### **Key Calculations**
- **Interest Rate**: Base rate + credit score adjustment
- **Monthly Payments**: PMT calculation for 12, 24, 36 months
- **Insurance Amount**: Motorcycle Price × Insurance Rate
- **Total First Payment**: Down payment + insurance + administration fee
- **LTV**: (Loan Amount / Motorcycle Price) × 100

---

## 💰 Personal Loan Template

### **Template Description**
Personal loan calculation with income-based approval and flexible terms.

### **Key Features**
- **Income-based Approval**: Debt-to-income ratio calculations
- **Credit Score Impact**: Risk-adjusted interest rates
- **Approval Probability**: Dynamic approval calculation
- **Debt Ratio Monitoring**: Current and total debt ratio tracking

### **Input Parameters**
1. **Loan Amount**: Rp 50,000,000
2. **Monthly Income**: Rp 10,000,000
3. **Credit Score**: 750
4. **Existing Monthly Debt**: Rp 2,000,000

### **Fixed Variables**
1. **Base Interest Rate**: 15% (0.15)
2. **Maximum Debt Ratio**: 40% (0.40)
3. **Processing Fee**: Rp 500,000

### **Data Source Parameters**
1. **Approval Probability**: Complex calculation based on credit score, income, and debt ratio

### **Key Calculations**
- **Current Debt Ratio**: (Existing Debt / Monthly Income) × 100
- **Interest Rate**: Base rate + credit score adjustment
- **Monthly Payments**: PMT calculation for 12, 24, 36 months
- **Total Debt Ratio**: Including new loan payment
- **Approval Status**: Based on maximum debt ratio
- **Total Cost**: Loan amount + processing fee

---

## 🔧 Template Features

### **Common Functionality**
1. **Drag & Drop Reordering**: Parameters can be reordered via drag and drop
2. **Real-time Calculation**: Automatic recalculation on parameter changes
3. **Data Source Integration**: Dynamic values from APIs, calculations, or databases
4. **Validation**: Configuration validation with error feedback
5. **Comparison Scenarios**: Side-by-side comparison with different inputs

### **Data Source Types**
1. **API Integration**: External API calls with variable substitution
2. **Calculation Engine**: Mathematical formulas with full function support
3. **Database Lookup**: Simulated database queries with realistic scenarios
4. **File Reading**: File-based data with variable path substitution

### **Mathematical Functions**
- **Financial Functions**: PMT, FV, PV, NPER, RATE
- **Mathematical Functions**: Math.max, Math.min, Math.round, etc.
- **Trigonometric Functions**: sin, cos, tan
- **Constants**: PI, E

### **Variable Integration**
- **Dynamic Substitution**: Variables replaced in URLs, queries, and calculations
- **Context Awareness**: All parameter types included in calculation context
- **Cascading Updates**: Changes trigger dependent parameter updates

---

## 📊 Usage Instructions

### **Loading Templates**
1. Navigate to the product configuration page
2. Use the "Loan Templates" section to select a template
3. Click on the desired template button
4. Template will load with pre-configured parameters
5. Calculations will run automatically

### **Customization**
1. Modify input parameters as needed
2. Adjust fixed variables for your business rules
3. Configure data source parameters for external integrations
4. Add or modify calculation formulas
5. Save changes to persist configuration

### **Validation**
1. Use "Validate Config" button for data source parameters
2. Check for missing variables in calculations
3. Verify API endpoints and database queries
4. Review error messages and fix issues

---

## 🎯 Business Benefits

### **Rapid Deployment**
- Pre-configured templates reduce setup time
- Realistic parameters based on actual loan calculations
- Comprehensive fee structures and insurance integration

### **Flexibility**
- Easy customization for different loan products
- Support for multiple tenors and scenarios
- Dynamic calculation engine with full mathematical support

### **Professional Features**
- Drag-and-drop parameter reordering
- Real-time validation and error handling
- Comparison scenarios for "what-if" analysis
- Data source integration for external systems

### **Compliance & Accuracy**
- LTV calculations for regulatory compliance
- Comprehensive fee breakdowns
- Risk-adjusted interest rates
- Approval probability calculations

---

## 🔄 Template Management

### **Creating New Templates**
1. Start with an existing template as a base
2. Modify parameters and calculations as needed
3. Add new data source integrations
4. Test calculations thoroughly
5. Save as a new product

### **Template Sharing**
- Templates are stored in localStorage
- Can be exported/imported for sharing
- Supports version control and updates
- Easy backup and restoration

### **Best Practices**
1. **Test Thoroughly**: Validate all calculations before deployment
2. **Document Changes**: Keep track of parameter modifications
3. **Regular Updates**: Update rates and fees as needed
4. **Backup Configurations**: Save working configurations
5. **User Training**: Train users on template features and customization

---

*This document provides a comprehensive overview of the loan product templates. For technical implementation details, refer to the source code and API documentation.*
