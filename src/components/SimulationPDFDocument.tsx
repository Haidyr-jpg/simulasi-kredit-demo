"use client";
import React from 'react';
import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';
import { SimulationData } from './SimulationPreviewTable';
import { NewVehicleFormValues } from './forms/types';

// Create styles
const styles = StyleSheet.create({
    page: {
        flexDirection: 'column',
        backgroundColor: '#ffffff',
        padding: 30,
        fontFamily: 'Helvetica',
    },
    header: {
        fontSize: 20,
        marginBottom: 20,
        textAlign: 'center',
        fontWeight: 'bold',
        color: '#1976d2',
    },
    section: {
        marginBottom: 15,
    },
    sectionTitle: {
        fontSize: 14,
        marginBottom: 10,
        fontWeight: 'bold',
        color: '#333',
        borderBottomWidth: 1,
        borderBottomColor: '#ddd',
        paddingBottom: 5,
    },
    row: {
        flexDirection: 'row',
        marginBottom: 8,
    },
    label: {
        width: '40%',
        fontSize: 12,
        fontWeight: 'bold',
        color: '#555',
    },
    value: {
        width: '60%',
        fontSize: 12,
        color: '#333',
    },
    table: {
        width: 'auto',
        borderStyle: 'solid',
        borderWidth: 1,
        borderRightWidth: 0,
        borderBottomWidth: 0,
        borderColor: '#ddd',
        marginBottom: 15,
    },
    tableRow: {
        margin: 'auto',
        flexDirection: 'row',
    },
    tableHeaderRow: {
        margin: 'auto',
        flexDirection: 'row',
        backgroundColor: '#f5f5f5',
    },
    tableColHeader: {
        width: '25%',
        borderStyle: 'solid',
        borderWidth: 1,
        borderLeftWidth: 0,
        borderTopWidth: 0,
        borderColor: '#ddd',
        padding: 4,
    },
    tableCol: {
        width: '25%',
        borderStyle: 'solid',
        borderWidth: 1,
        borderLeftWidth: 0,
        borderTopWidth: 0,
        borderColor: '#ddd',
        padding: 4,
    },
    tableCellHeader: {
        fontSize: 10,
        fontWeight: 'bold',
        color: '#333',
    },
    tableCell: {
        fontSize: 9,
        color: '#333',
    },
    breakdownTable: {
        marginTop: 15,
    },
    breakdownTableColHeader: {
        width: '20%',
        borderStyle: 'solid',
        borderWidth: 1,
        borderLeftWidth: 0,
        borderTopWidth: 0,
        borderColor: '#ddd',
        padding: 3,
    },
    breakdownTableCol: {
        width: '20%',
        borderStyle: 'solid',
        borderWidth: 1,
        borderLeftWidth: 0,
        borderTopWidth: 0,
        borderColor: '#ddd',
        padding: 3,
    },
});

interface SimulationPDFDocumentProps {
    formData: NewVehicleFormValues;
    simulations: SimulationData[];
    intl: {
        formatMessage: (descriptor: { id: string }) => string;
    };
}

const formatCurrency = (amount: number) => {
    return `Rp ${amount.toLocaleString('id-ID')}`;
};

const getVehicleTypeLabel = (type: string) => {
    const typeMap: { [key: string]: string } = {
        'new-vehicle': 'New Vehicle',
        'used-vehicle': 'Used Vehicle',
        'new-motorcycle': 'New Motorcycle',
        'multi-finance': 'Multi Finance',
        'fleet': 'Fleet'
    };
    return typeMap[type] || type;
};

const SimulationPDFDocument: React.FC<SimulationPDFDocumentProps> = ({
    formData,
    simulations,
    intl
}) => (
    <Document>
        <Page size="A4" style={styles.page}>
            {/* Header */}
            <Text style={styles.header}>
                {intl.formatMessage({ id: "formSimulation.pdf.title" })}
            </Text>

            {/* Vehicle Information Section */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>
                    {intl.formatMessage({ id: "formSimulation.pdf.vehicleInfo" })}
                </Text>

                <View style={styles.row}>
                    <Text style={styles.label}>
                        {intl.formatMessage({ id: "formSimulation.pdf.vehicleType" })}:
                    </Text>
                    <Text style={styles.value}>
                        {getVehicleTypeLabel(formData.type)}
                        {typeof formData.vehicleType === 'object'
                            ? `${formData.vehicleType.brand} - ${formData.vehicleType.model}`
                            : formData.vehicleType}
                    </Text>
                </View>

                <View style={styles.row}>
                    <Text style={styles.label}>
                        {intl.formatMessage({ id: "formSimulation.pdf.vehicleYear" })}:
                    </Text>
                    <Text style={styles.value}>{formData.vehicleYear}</Text>
                </View>

                <View style={styles.row}>
                    <Text style={styles.label}>
                        {intl.formatMessage({ id: "formSimulation.pdf.vehiclePrice" })}:
                    </Text>
                    <Text style={styles.value}>
                        {formatCurrency(Number(formData.vehiclePrice))}
                    </Text>
                </View>

                <View style={styles.row}>
                    <Text style={styles.label}>
                        {intl.formatMessage({ id: "formSimulation.pdf.downPayment" })}:
                    </Text>
                    <Text style={styles.value}>
                        {formatCurrency(Number(formData.downPayment))}
                    </Text>
                </View>

                <View style={styles.row}>
                    <Text style={styles.label}>
                        {intl.formatMessage({ id: "formSimulation.pdf.area" })}:
                    </Text>
                    <Text style={styles.value}>{formData.area}</Text>
                </View>

                <View style={styles.row}>
                    <Text style={styles.label}>
                        {intl.formatMessage({ id: "formSimulation.pdf.insuranceType" })}:
                    </Text>
                    <Text style={styles.value}>{formData.insuranceType}</Text>
                </View>

                <View style={styles.row}>
                    <Text style={styles.label}>
                        {intl.formatMessage({ id: "formSimulation.pdf.installmentType" })}:
                    </Text>
                    <Text style={styles.value}>{formData.installmentType}</Text>
                </View>
            </View>

            {/* Simulation Results Section */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>
                    {intl.formatMessage({ id: "formSimulation.pdf.simulationResults" })}
                </Text>

                {/* Main simulation table */}
                <View style={styles.table}>
                    <View style={styles.tableHeaderRow}>
                        <View style={styles.tableColHeader}>
                            <Text style={styles.tableCellHeader}>
                                {intl.formatMessage({ id: "formSimulation.table.tenor" })}
                            </Text>
                        </View>
                        <View style={styles.tableColHeader}>
                            <Text style={styles.tableCellHeader}>
                                {intl.formatMessage({ id: "formSimulation.table.installment" })}
                            </Text>
                        </View>
                        <View style={styles.tableColHeader}>
                            <Text style={styles.tableCellHeader}>
                                {intl.formatMessage({ id: "formSimulation.table.firstPayment" })}
                            </Text>
                        </View>
                        <View style={styles.tableColHeader}>
                            <Text style={styles.tableCellHeader}>
                                {intl.formatMessage({ id: "formSimulation.table.principal" })}
                            </Text>
                        </View>
                    </View>

                    {simulations.map((simulation, index) => (
                        <View style={styles.tableRow} key={index}>
                            <View style={styles.tableCol}>
                                <Text style={styles.tableCell}>
                                    {simulation.tenor} {intl.formatMessage({ id: "formSimulation.fields.tenor.label" }).split(' ')[1]}
                                </Text>
                            </View>
                            <View style={styles.tableCol}>
                                <Text style={styles.tableCell}>
                                    {formatCurrency(simulation.monthlyInstallment)}
                                </Text>
                            </View>
                            <View style={styles.tableCol}>
                                <Text style={styles.tableCell}>
                                    {formatCurrency(simulation.totalFirstPayment)}
                                </Text>
                            </View>
                            <View style={styles.tableCol}>
                                <Text style={styles.tableCell}>
                                    {formatCurrency(simulation.principal)}
                                </Text>
                            </View>
                        </View>
                    ))}
                </View>

                {/* Breakdown tables for each simulation */}
                {simulations.map((simulation, simIndex) => (
                    simulation.breakdown && simulation.breakdown.length > 0 && (
                        <View key={`breakdown-${simIndex}`} style={styles.breakdownTable}>
                            <Text style={[styles.sectionTitle, { fontSize: 12, marginBottom: 8 }]}>
                                {intl.formatMessage({ id: "formSimulation.table.breakdown" })} - {simulation.tenor} {intl.formatMessage({ id: "formSimulation.fields.tenor.label" }).split(' ')[1]}
                            </Text>

                            <View style={styles.table}>
                                <View style={styles.tableHeaderRow}>
                                    <View style={styles.breakdownTableColHeader}>
                                        <Text style={styles.tableCellHeader}>
                                            {intl.formatMessage({ id: "formSimulation.table.month" })}
                                        </Text>
                                    </View>
                                    <View style={styles.breakdownTableColHeader}>
                                        <Text style={styles.tableCellHeader}>
                                            {intl.formatMessage({ id: "formSimulation.table.principalAmount" })}
                                        </Text>
                                    </View>
                                    <View style={styles.breakdownTableColHeader}>
                                        <Text style={styles.tableCellHeader}>
                                            {intl.formatMessage({ id: "formSimulation.table.interest" })}
                                        </Text>
                                    </View>
                                    <View style={styles.breakdownTableColHeader}>
                                        <Text style={styles.tableCellHeader}>
                                            {intl.formatMessage({ id: "formSimulation.table.totalInstallment" })}
                                        </Text>
                                    </View>
                                    <View style={styles.breakdownTableColHeader}>
                                        <Text style={styles.tableCellHeader}>
                                            {intl.formatMessage({ id: "formSimulation.table.remainingPrincipal" })}
                                        </Text>
                                    </View>
                                </View>

                                {simulation.breakdown.map((row, rowIndex) => (
                                    <View style={styles.tableRow} key={rowIndex}>
                                        <View style={styles.breakdownTableCol}>
                                            <Text style={styles.tableCell}>{row.month}</Text>
                                        </View>
                                        <View style={styles.breakdownTableCol}>
                                            <Text style={styles.tableCell}>
                                                {formatCurrency(row.principal)}
                                            </Text>
                                        </View>
                                        <View style={styles.breakdownTableCol}>
                                            <Text style={styles.tableCell}>
                                                {formatCurrency(row.interest)}
                                            </Text>
                                        </View>
                                        <View style={styles.breakdownTableCol}>
                                            <Text style={styles.tableCell}>
                                                {formatCurrency(row.monthlyPayment)}
                                            </Text>
                                        </View>
                                        <View style={styles.breakdownTableCol}>
                                            <Text style={styles.tableCell}>
                                                {formatCurrency(row.remainingPrincipal)}
                                            </Text>
                                        </View>
                                    </View>
                                ))}
                            </View>
                        </View>
                    )
                ))}
            </View>
        </Page>
    </Document>
);

export default SimulationPDFDocument;
