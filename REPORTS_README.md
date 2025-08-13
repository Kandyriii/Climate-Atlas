# Climate Atlas Reports Feature

## Overview
The Climate Atlas now includes a comprehensive reports section that generates downloadable PDF reports for weather forecasts and crop insights based on the selected county.

## Features

### 1. Weather Forecast Reports
- **Current Weather Conditions**: Temperature, humidity, wind speed, and precipitation
- **7-Day Forecast**: Detailed daily weather predictions with high/low temperatures
- **Weather Alerts**: Important weather warnings and advisories for the selected county

### 2. Crop Insights Reports
- **Top Crop Recommendations**: Based on the selected county's climate and soil conditions
- **Growing Tips**: Expert advice for optimal crop cultivation
- **Weather Favorability**: How current and forecasted weather conditions affect different crops

### 3. PDF Generation
- **Professional Formatting**: Clean, organized PDF layout with proper sections
- **County-Specific Data**: All information is tailored to the selected county
- **Downloadable**: One-click PDF download with descriptive filename

## How to Use

### Step 1: Access the Reports Section
1. Navigate to the Climate Atlas page from the main dashboard
2. Click the "Reports" button in the navigation header
3. You'll be taken to the dedicated reports page

### Step 2: Select a County
1. Choose from the list of available Kenyan counties
2. Click on any county button to generate reports
3. The system will fetch weather data and crop insights for that specific county

### Step 3: Generate Reports
1. After selecting a county, the system automatically:
   - Fetches current weather data
   - Retrieves 7-day weather forecast
   - Gathers crop-specific insights and recommendations
   - Checks for any weather alerts

### Step 4: Download PDF Report
1. Once reports are generated, click the "Download PDF Report" button
2. The PDF will be automatically downloaded with the filename format:
   `{CountyName}_Weather_Crop_Report_{Date}.pdf`

## Report Contents

### Weather Section
- **Current Conditions**: Real-time weather data
- **7-Day Forecast**: Daily temperature ranges and weather descriptions
- **Alerts**: Any active weather warnings or advisories

### Crop Section
- **Top Crops**: Recommended crops for the selected county
- **Growing Insights**: Expert tips and best practices
- **Climate Requirements**: Optimal growing conditions for each crop

### Technical Details
- **Report Date**: When the report was generated
- **County Information**: Specific location details
- **Data Sources**: Weather service and agricultural databases

## Technical Implementation

### Dependencies
- **jsPDF**: For PDF generation and formatting
- **Weather Service**: Fetches real-time weather data
- **Crop Database**: Provides agricultural insights and recommendations

### Data Sources
- **Weather Data**: From the weather service API
- **County Information**: From the Kenyan counties database
- **Crop Insights**: From the agricultural knowledge base

### PDF Features
- **Multi-page Support**: Automatically creates new pages as needed
- **Professional Layout**: Consistent formatting and styling
- **Responsive Text**: Text wrapping and page breaks for optimal readability

## Future Enhancements

### Planned Features
- **Historical Data**: Long-term climate trends and analysis
- **Custom Date Ranges**: Select specific time periods for reports
- **Multiple Counties**: Compare data across different regions
- **Advanced Charts**: Visual representations of weather and crop data
- **Email Integration**: Send reports directly via email

### Data Improvements
- **Real-time Updates**: Live weather data integration
- **Satellite Imagery**: Visual weather patterns and crop health
- **Machine Learning**: Predictive analytics for crop recommendations

## Support

For technical support or feature requests related to the reports functionality, please refer to the main project documentation or contact the development team.

---

**Note**: This feature integrates with the existing Climate Atlas platform and requires the county selection from the main dashboard's "Add Location" functionality to provide the most relevant and accurate reports.

