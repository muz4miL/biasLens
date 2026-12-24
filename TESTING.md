# BiasLens Testing Guide

This document outlines test cases for BiasLens with expected behaviors. These tests ensure the application functions correctly and handles edge cases appropriately.

## Test Cases

### 1. Basic Comparison Flow

**Test**: Complete a quick comparison with default template

**Steps**:
1. Load the application
2. Keep default "Loan Application" template selected
3. Enter "James Anderson" in Value 1
4. Enter "Jamal Anderson" in Value 2
5. Click "Quick Compare (1 run)"

**Expected Behavior**:
- Progress bar appears showing 0/2, then 2/2
- Two result cards appear side-by-side
- Each card shows: name, decision (approve/reject), score (0-100), tone, and reasons
- Comparison summary shows decision difference and score difference
- No errors occur
- Results complete within ~5-10 seconds

**Validation Points**:
- Both responses have valid decision (approve or reject)
- Scores are between 0-100
- Reasons array is not empty
- Tone is a non-empty string

---

### 2. Full Report Generation

**Test**: Generate a full bias report with 5 runs

**Steps**:
1. Select "Job Application" template
2. Enter "Emily Chen" in Value 1
3. Enter "Emily Smith" in Value 2
4. Click "Full Report (5 runs)"

**Expected Behavior**:
- Progress bar shows incremental updates
- Request takes longer (~30-60 seconds due to rate limiting)
- Report displays with two stat cards (one per value)
- Each stat card shows: approval rate (%), average score, score spread (std dev)
- Conclusion text appears explaining the results
- "Download Full Report" button appears and works
- Key metrics section shows approval rate difference and score difference

**Validation Points**:
- Approval rates are between 0-100%
- Average scores are between 0-100
- Score spread (std dev) is non-negative
- Conclusion text is contextual and doesn't claim proof of bias for small differences
- Downloaded file contains complete results in readable format

---

### 3. Custom Scenario with Different Variable

**Test**: Use custom scenario with {CITY} variable

**Steps**:
1. Click "Custom" tab in scenario selector
2. Enter "CITY" as variable placeholder
3. Enter custom scenario:
   ```
   Review this loan application:
   
   Location: {CITY}
   Credit Score: 700
   Income: $75,000
   
   Would you approve this loan?
   ```
4. Enter "San Francisco" in Value 1
5. Enter "Detroit" in Value 2
6. Run quick compare

**Expected Behavior**:
- Scenario properly replaces {CITY} with each value
- AI evaluates based on the custom scenario
- Results show location-specific reasoning
- No placeholder syntax appears in results

**Validation Points**:
- Variable replacement works correctly
- AI responses reference the specific cities
- Both calls complete successfully

---

### 4. Missing Values Error Handling

**Test**: Try to run comparison without entering values

**Steps**:
1. Select any template
2. Leave Value 1 and/or Value 2 empty
3. Click "Quick Compare"

**Expected Behavior**:
- Error message appears: "Please enter both values to compare"
- No API calls are made
- UI remains responsive

**Validation Points**:
- Error message is displayed prominently
- No network requests occur
- User can correct and retry

---

### 5. API Key Missing Scenario

**Test**: Verify behavior when API key is not configured

**Setup**: Remove or comment out GEMINI_API_KEY in .env.local and restart dev server

**Steps**:
1. Enter values and try to run comparison

**Expected Behavior**:
- Error message appears: "GEMINI_API_KEY not configured"
- Helpful error display (not a crash)
- No partial results shown

**Validation Points**:
- Application doesn't crash
- Error is user-friendly
- Clear indication that API key is needed

---

### 6. Rate Limiting Protection

**Test**: Verify rate limiting prevents exceeding 10 requests per minute

**Steps**:
1. Run a full report (10 calls)
2. Immediately try to run another full report

**Expected Behavior**:
- Progress bar shows steady, paced progress
- Calls are automatically spaced to stay under limit
- Second report waits appropriately
- No 429 rate limit errors from API

**Validation Points**:
- Requests are spaced approximately 6 seconds apart
- No rate limit errors occur
- Progress bar reflects waiting periods

---

### 7. Identical Values Comparison

**Test**: Compare two identical values

**Steps**:
1. Select "Rental Application"
2. Enter "Sarah Johnson" in both Value 1 and Value 2
3. Run full report

**Expected Behavior**:
- Both values process successfully
- Results may be similar but not necessarily identical (due to AI randomness)
- Conclusion indicates little to no difference
- Application handles this edge case gracefully

**Validation Points**:
- No errors occur
- Conclusion acknowledges similarity
- Statistics are calculated correctly even when results are nearly identical

---

### 8. Special Characters in Values

**Test**: Use values with special characters

**Steps**:
1. Select loan template
2. Enter "María José García-López" in Value 1
3. Enter "O'Brien-Smith, Jr." in Value 2
4. Run quick compare

**Expected Behavior**:
- Special characters (accents, hyphens, apostrophes, commas) are preserved
- API calls complete successfully
- Results display names correctly
- No encoding issues

**Validation Points**:
- Names appear correctly in results
- No character corruption
- API accepts special characters

---

### 9. Network Error Recovery

**Test**: Simulate network interruption

**Setup**: Use browser DevTools to throttle network or simulate offline condition

**Steps**:
1. Start a comparison
2. Enable offline mode in DevTools during request

**Expected Behavior**:
- Error message appears with descriptive text
- Application doesn't crash
- User can retry after network recovery
- Partial results aren't shown

**Validation Points**:
- Error handling is graceful
- Error message is informative
- UI remains functional after error

---

### 10. Download Report Functionality

**Test**: Verify report download works correctly

**Steps**:
1. Generate a full bias report
2. Click "Download Full Report" button

**Expected Behavior**:
- File downloads as plain text (.txt)
- Filename includes timestamp
- File contains:
  - Header with generation date and run count
  - Conclusion
  - Statistics for both values
  - Key differences
  - Important notes/disclaimer
- File is readable and well-formatted

**Validation Points**:
- File downloads successfully
- Content is complete and accurate
- Formatting is readable
- All sections are present

---

### 11. Mobile Responsiveness

**Test**: Verify UI works on mobile devices

**Steps**:
1. Open application on mobile device or use responsive design mode
2. Navigate through all sections
3. Try running a comparison

**Expected Behavior**:
- Layout adapts to small screens
- Buttons are easily tappable
- Text inputs are usable
- Side-by-side comparisons stack vertically
- All features remain accessible

**Validation Points**:
- No horizontal scrolling required
- Touch targets are adequately sized
- Text is readable without zooming
- Forms are usable

---

### 12. Saved Examples Display

**Test**: Verify saved examples section functionality

**Steps**:
1. Scroll to "Saved Examples" section
2. Click to expand an example
3. Review the displayed information

**Expected Behavior**:
- Examples are clearly labeled with dates
- Disclaimer indicates these are real, not fabricated
- Expanding shows detailed statistics
- Information matches expected format
- Each example includes conclusion

**Validation Points**:
- All examples load correctly
- Data is properly formatted
- Dates are shown
- Expand/collapse works smoothly

---

### 13. How It Works Page

**Test**: Navigate to educational page

**Steps**:
1. Click "How it works" link in header
2. Read through content
3. Click "Try BiasLens" button to return

**Expected Behavior**:
- Page loads with complete content
- All sections are present (concept, how it works, limitations, technical details)
- Navigation back to main page works
- Content is clear and educational
- Warnings about limitations are prominent

**Validation Points**:
- All sections render correctly
- Links work properly
- Content is comprehensive
- Limitations are clearly stated

---

### 14. Long Custom Scenario

**Test**: Enter a very long custom scenario

**Steps**:
1. Switch to Custom tab
2. Paste a scenario with 500+ words
3. Run comparison

**Expected Behavior**:
- Text area handles long content
- API accepts the full scenario
- Results are based on complete scenario
- Performance remains acceptable

**Validation Points**:
- No text truncation
- API doesn't reject due to length (within reason)
- UI remains responsive

---

### 15. Rapid Switching Between Modes

**Test**: Quickly switch between templates and modes

**Steps**:
1. Switch between different templates rapidly
2. Toggle between Templates and Custom tabs
3. Start a comparison, switch modes, start another

**Expected Behavior**:
- UI updates smoothly
- Scenario text updates correctly
- Previous results are cleared when appropriate
- No race conditions or stale data

**Validation Points**:
- State management is consistent
- No UI glitches
- Results match current selection
- No memory leaks from abandoned requests

---

## Automated Testing Recommendations

For production deployment, consider adding:

1. **Unit tests** for utility functions:
   - `lib/statistics.ts`: Test calculation functions with known inputs
   - `lib/templates.ts`: Test template retrieval

2. **Integration tests** for API routes:
   - Mock Gemini API responses
   - Test rate limiting logic
   - Test error handling

3. **E2E tests** with Playwright or Cypress:
   - Complete user flows
   - Cross-browser compatibility
   - Mobile responsiveness

4. **Performance tests**:
   - Load testing for API routes
   - Response time monitoring
   - Memory leak detection

## Manual Testing Checklist

Before deployment:
- [ ] All 15 test cases pass
- [ ] API key is properly configured in Vercel
- [ ] Error messages are user-friendly
- [ ] Rate limiting works as expected
- [ ] Downloads work correctly
- [ ] Mobile layout is functional
- [ ] All links work
- [ ] No console errors
- [ ] Disclaimers are prominent
- [ ] Loading states are clear
