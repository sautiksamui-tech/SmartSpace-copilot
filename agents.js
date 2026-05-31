// SmartSpace - AI Orchestrator & Specialist Agents

const SmartSpaceAgents = {
  // Active logs for the frontend to display agent execution reasoning
  executionLogs: [],

  log(agent, message) {
    const timestamp = new Date().toLocaleTimeString();
    this.executionLogs.push({ timestamp, agent, message });
    console.log(`[${timestamp}] [${agent}] ${message}`);
  },

  clearLogs() {
    this.executionLogs = [];
  },

  // 1. COMMUTE INTELLIGENCE AGENT
  runCommuteAnalysis(property, officeHubKey, commuteToleranceMins) {
    this.log("Commute Agent", `Analyzing commute for property '${property.title}' to hub '${officeHubKey}'`);
    
    const hub = OFFICE_HUBS[officeHubKey];
    if (!hub) {
      this.log("Commute Agent", `No office hub specified or found for key: ${officeHubKey}. Defaulting to Connaught Place.`);
      return { distanceKm: 0, estimatedMins: 0, peakMins: 0, warning: null, rating: 50 };
    }

    const distance = calculateDistance(property.lat, property.lng, hub.lat, hub.lng);
    const estimatedTypical = estimateCommuteDuration(distance, "typical");
    const estimatedPeak = estimateCommuteDuration(distance, "peak");

    let warning = null;
    let rating = 100 - (estimatedTypical * 1.5);
    rating = Math.max(10, Math.min(100, rating));

    if (estimatedTypical > commuteToleranceMins) {
      warning = `Commute of ~${estimatedTypical} mins exceeds your limit of ${commuteToleranceMins} mins.`;
      this.log("Commute Agent", `Warning: ${warning}`);
      rating -= 20; // Commute penalty
    }

    this.log("Commute Agent", `Calculated distance: ${distance.toFixed(2)} km. Est typical commute: ${estimatedTypical} mins (Peak: ${estimatedPeak} mins).`);
    return {
      distanceKm: parseFloat(distance.toFixed(2)),
      estimatedMins: estimatedTypical,
      peakMins: estimatedPeak,
      warning,
      rating: Math.max(0, Math.round(rating))
    };
  },

  // 2. MARKET INTELLIGENCE AGENT
  runMarketAnalysis(localityKey) {
    this.log("Market Agent", `Retrieving market analytics and confidence insights for locality: ${localityKey}`);
    const stats = LOCALITY_STATS[localityKey];
    if (!stats) {
      this.log("Market Agent", `Warning: Market statistics missing for locality '${localityKey}'. Simulated fallback loaded.`);
      return {
        name: localityKey,
        avgRent: 30000,
        priceTrend: "+5.0% YoY",
        investmentScore: 70,
        livabilityScore: 75,
        safetyScore: 4.0,
        walkabilityScore: 70,
        rentalCompetitiveness: "Moderate",
        confidence: 60,
        description: "Simulated market data for unlisted locality."
      };
    }

    this.log("Market Agent", `Loaded metrics: Rent trend ${stats.priceTrend}, Livability ${stats.livabilityScore}/100, Investment score ${stats.investmentScore}/100.`);
    return {
      ...stats,
      confidence: 90
    };
  },

  // 3. LIFESTYLE MATCHMAKING AGENT
  runLifestyleMatchmaking(inputs) {
    this.log("Lifestyle Agent", "Starting spatial-lifestyle matchmaking engine.");
    const officeHubKey = inputs.officeHub || "connaught_place";
    const budget = parseFloat(inputs.budget) || Infinity;
    const commuteTolerance = parseInt(inputs.commuteTolerance) || 60;
    const selectedTags = inputs.lifestyleTags || [];
    const requiredAmenities = inputs.amenities || [];
    const isHybrid = selectedTags.includes("hybrid_work");

    this.log("Lifestyle Agent", `User profile - Budget: ${budget === Infinity ? 'Flexible' : budget + ' INR'}, Commute Limit: ${commuteTolerance} mins, Hybrid work: ${isHybrid}`);

    const rankedProperties = PROPERTIES.map(prop => {
      // Run Commute Agent
      const commuteData = this.runCommuteAnalysis(prop, officeHubKey, commuteTolerance);
      
      // Run Market Agent
      const marketData = this.runMarketAnalysis(prop.locality);

      // Calculations
      // Affordability Score
      let affordabilityScore = 100;
      if (budget !== Infinity) {
        if (prop.rent <= budget) {
          affordabilityScore = 100;
        } else if (prop.rent <= budget * 1.1) {
          affordabilityScore = 80;
        } else if (prop.rent <= budget * 1.25) {
          affordabilityScore = 50;
        } else {
          affordabilityScore = 15;
        }
      }

      // Metro accessibility Score
      let metroScore = 100 - (prop.metroDistanceKm * 40);
      metroScore = Math.max(0, Math.min(100, Math.round(metroScore)));

      // Safety Score (1-5 base)
      const safetyScore = Math.round(prop.safetyRating * 20);

      // Lifestyle compatibility Match
      let matchingTagsCount = 0;
      selectedTags.forEach(tag => {
        if (prop.lifestyleTags.includes(tag)) matchingTagsCount++;
      });
      const tagMatchScore = selectedTags.length > 0 ? Math.round((matchingTagsCount / selectedTags.length) * 100) : 100;

      // Amenity proximity
      let matchingAmenitiesCount = 0;
      requiredAmenities.forEach(amenity => {
        if (prop.amenities.includes(amenity)) matchingAmenitiesCount++;
      });
      const amenityScore = requiredAmenities.length > 0 ? Math.round((matchingAmenitiesCount / requiredAmenities.length) * 100) : 100;

      // Work-life balance (Hybrid work factor)
      // Hybrid workers value size/amenities (like high-speed internet, power backup, balcony) higher than commute times
      let workLifeScore = 80;
      if (isHybrid) {
        const hasInternet = prop.amenities.includes("High-speed Internet");
        const hasBackup = prop.amenities.includes("Power Backup");
        const hasBalcony = prop.amenities.includes("Balcony");
        workLifeScore = (hasInternet ? 40 : 10) + (hasBackup ? 30 : 10) + (hasBalcony ? 30 : 10);
      }

      // Weighted reasoning calculation
      // Weights differ based on Hybrid status
      let weights = {};
      if (isHybrid) {
        weights = { commute: 0.15, affordability: 0.25, lifestyle: 0.20, metro: 0.10, safety: 0.15, amenities: 0.15 };
      } else {
        weights = { commute: 0.35, affordability: 0.25, lifestyle: 0.10, metro: 0.15, safety: 0.10, amenities: 0.05 };
      }

      const overallScore = Math.round(
        (commuteData.rating * weights.commute) +
        (affordabilityScore * weights.affordability) +
        (tagMatchScore * weights.lifestyle) +
        (metroScore * weights.metro) +
        (safetyScore * weights.safety) +
        (amenityScore * weights.amenities)
      );

      // Build Tradeoffs explanation
      const tradeoffs = [];
      if (commuteData.estimatedMins > commuteTolerance) {
        tradeoffs.push(`Exceeds commute preference by ${commuteData.estimatedMins - commuteTolerance} mins for central office access.`);
      }
      if (prop.rent > budget) {
        tradeoffs.push(`Rent is ${Math.round(((prop.rent - budget)/budget)*100)}% over-budget, but features high premium safety (${prop.safetyRating}/5).`);
      }
      if (prop.metroDistanceKm > 1.5) {
        tradeoffs.push(`Metro station is far (${prop.metroDistanceKm} km), making public transit dependent on local autos.`);
      }
      if (matchingTagsCount < selectedTags.length && selectedTags.length > 0) {
        const missing = selectedTags.filter(t => !prop.lifestyleTags.includes(t));
        tradeoffs.push(`Missing lifestyle tags: [${missing.join(', ')}].`);
      }

      this.log("Lifestyle Agent", `Evaluated '${prop.title}': Match score: ${overallScore}%, Commute rating: ${commuteData.rating}%, Affordability: ${affordabilityScore}%`);

      return {
        property: prop,
        scores: {
          overall: overallScore,
          commute: commuteData.rating,
          affordability: affordabilityScore,
          lifestyle: tagMatchScore,
          metro: metroScore,
          safety: safetyScore,
          amenities: amenityScore,
          workLife: workLifeScore
        },
        commute: commuteData,
        market: marketData,
        tradeoffs,
        whyRecommended: `Recommended due to high ${overallScore > 80 ? 'alignment' : 'compatibility'} with budget & safety standards, located in ${marketData.name} (${marketData.priceTrend}).`
      };
    });

    // Sort by overall matchmaking score descending
    return rankedProperties.sort((a, b) => b.scores.overall - a.scores.overall);
  },

  // 4. LISTING GENERATION AGENT
  runListingGeneration(inputData) {
    this.log("Listing Builder Agent", "Processing listing details from input sources.");

    let text = inputData.text || "";
    const voiceText = inputData.voiceTranscription || "";
    const uploadedImages = inputData.images || [];

    // Normalize mixed Hindi-English (Hinglish) inputs
    if (voiceText) {
      this.log("Listing Builder Agent", `Normalizing transcription input: "${voiceText}"`);
      text += " " + this.normalizeHinglish(voiceText);
    }

    this.log("Listing Builder Agent", `Consolidated description to digest: "${text}"`);

    // Extract configurations
    const bhkMatch = text.match(/(\d)\s*(BHK|bedroom|bed room|bhk)/i);
    const bhk = bhkMatch ? parseInt(bhkMatch[1]) : null;

    const rentMatch = text.match(/(\d{2,3},?\d{3})|(\d{1,2}\s*(Lakh|lakh|k|thousand|l|thousand\s*inr|inr))/i);
    let inferredRent = null;
    if (rentMatch) {
      const matchVal = rentMatch[0].toLowerCase();
      if (matchVal.includes("k") || matchVal.includes("thousand")) {
        inferredRent = parseInt(matchVal.replace(/\D/g, "")) * 1000;
      } else if (matchVal.includes("lakh") || matchVal.includes("l")) {
        inferredRent = parseFloat(matchVal.replace(/[^\d.]/g, "")) * 100000;
      } else {
        inferredRent = parseInt(matchVal.replace(/\D/g, ""));
      }
    }

    // Infer amenities carefully
    const amenityKeywords = {
      "24/7 Security": ["security", "guard", "cctv", "safe", "surveillance"],
      "Power Backup": ["backup", "power backup", "generator", "ups"],
      "Gym": ["gym", "fitness", "workout"],
      "High-speed Internet": ["wifi", "internet", "fiber", "broadband", "wi-fi"],
      "Balcony": ["balcony", "balconies", "terrace", "open space"],
      "Pet Friendly": ["pet", "pets allowed", "dog", "cat", "animal"],
      "Elevator": ["lift", "elevator"],
      "Car Parking": ["parking", "garage", "car slot", "basement parking"]
    };

    const inferredAmenities = [];
    Object.keys(amenityKeywords).forEach(amenity => {
      const keywords = amenityKeywords[amenity];
      const found = keywords.some(kw => text.toLowerCase().includes(kw));
      if (found) {
        inferredAmenities.push(amenity);
      }
    });

    // Check images to extract amenities (simulated image understanding agent)
    let imageInferredAmenities = [];
    let imageConfidence = 100;
    if (uploadedImages.length > 0) {
      this.log("Listing Builder Agent", `Analyzing ${uploadedImages.length} uploaded property images.`);
      uploadedImages.forEach(img => {
        if (img.name && img.name.toLowerCase().includes("blurry")) {
          imageConfidence = 40;
          this.log("Listing Builder Agent", "Warning: Blurry image detected. Lowering visual understanding confidence.");
        } else {
          // Simulate extraction from visual tags
          imageInferredAmenities.push("Balcony");
          imageInferredAmenities.push("Modular Kitchen");
        }
      });
      // Deduplicate
      imageInferredAmenities = [...new Set(imageInferredAmenities)];
      imageInferredAmenities.forEach(am => {
        if (!inferredAmenities.includes(am)) inferredAmenities.push(am);
      });
    }

    const missingFields = [];
    if (!bhk) missingFields.push("bhk_configuration");
    if (!inferredRent) missingFields.push("expected_rent");
    if (inferredAmenities.length === 0) missingFields.push("verified_amenities");

    // Suggest locality based on text
    let suggestedLocality = "Unknown";
    Object.keys(LOCALITY_STATS).forEach(key => {
      if (text.toLowerCase().includes(key) || text.toLowerCase().includes(LOCALITY_STATS[key].name.toLowerCase())) {
        suggestedLocality = LOCALITY_STATS[key].name;
      }
    });
    if (suggestedLocality === "Unknown") missingFields.push("exact_locality");

    // Build professional title & description
    const title = `${bhk ? bhk + ' BHK' : 'Premium'} Apartment at ${suggestedLocality !== "Unknown" ? suggestedLocality : 'NCR'}`;
    const generatedDesc = `A beautifully structured ${bhk ? bhk + ' BHK' : 'residential'} home featuring ${inferredAmenities.slice(0, 4).join(', ')}. Perfect for urban professionals seeking spatial comfort.`;

    const generatedListing = {
      title,
      suggestedPricingRange: inferredRent ? `${inferredRent - 3000} - ${inferredRent + 3000} INR` : "Rent not specified",
      bedrooms: bhk,
      amenities: inferredAmenities,
      description: generatedDesc,
      locality: suggestedLocality,
      imageConfidenceScore: imageConfidence
    };

    this.log("Listing Builder Agent", `Successfully compiled listing. Missing critical fields: [${missingFields.join(', ')}]`);

    return {
      generatedListing,
      missingFields
    };
  },

  normalizeHinglish(text) {
    // Normalizes Hinglish/Hindi phrases commonly used in Delhi NCR listings
    let normalized = text;
    const translations = [
      { regex: /paas mein metro hai/gi, replacement: "close to metro station" },
      { regex: /rent kitna hai/gi, replacement: "what is the rent" },
      { regex: /25 hazaar/gi, replacement: "25000" },
      { regex: /do bedroom/gi, replacement: "2 BHK" },
      { regex: /security guard rehta hai/gi, replacement: "24/7 security guard" },
      { regex: /gaadi park/gi, replacement: "car parking space" },
      { regex: /wifi chalta hai/gi, replacement: "high-speed wifi internet" },
      { regex: /pani ki dikkat nahi hai/gi, replacement: "no water supply issues" }
    ];
    translations.forEach(t => {
      normalized = normalized.replace(t.regex, t.replacement);
    });
    return normalized;
  },

  // 5. VALIDATION AGENT
  runValidation(inputs, results, isListingMode = false) {
    this.log("Validation Agent", "Initiating consistency check on model outputs.");
    const warnings = [];
    let confidenceScore = 95;

    if (isListingMode) {
      const { generatedListing, missingFields } = results;
      if (missingFields.includes("expected_rent")) {
        warnings.push("No rental details specified in listing query. Pricing defaults cannot be estimated.");
        confidenceScore -= 15;
      }
      if (generatedListing.imageConfidenceScore < 50) {
        warnings.push("Uploaded images are low quality or blurry. Verified amenities visual trust is low.");
        confidenceScore -= 20;
      }
      this.log("Validation Agent", `Listing validation completed. Final confidence: ${confidenceScore}%`);
      return { warnings, confidenceScore };
    }

    const budget = parseFloat(inputs.budget) || Infinity;
    const commuteTolerance = parseInt(inputs.commuteTolerance) || 60;
    const officeHubKey = inputs.officeHub || "connaught_place";

    // Contradiction 1: Budget too low for prime locations
    if (budget < 25000) {
      warnings.push("Budget of <25,000 INR is highly restricted for prime Delhi NCR. Suggesting Indirapuram or smaller Dwarka configurations.");
      confidenceScore -= 10;
    }

    // Contradiction 2: Short commute to Gurgaon Cyber City but very small budget
    if (officeHubKey === "gurgaon_cyber_city" && budget < 30000 && commuteTolerance < 30) {
      warnings.push("Contradictory requirements: High rent in Gurgaon Cyber City combined with low budget (<30,000) and short commute tolerance (<30m).");
      confidenceScore -= 20;
    }

    // Contradiction 3: Wants Short Commute but has high tolerance limit set?
    if (commuteTolerance < 20) {
      warnings.push("Extremely short commute tolerance (<20 mins) will filter out 85%+ of properties in peak Delhi NCR hours.");
      confidenceScore -= 10;
    }

    // Check if any property was successfully found
    if (results.length === 0) {
      warnings.push("No exact matches found matching all filters. Try increasing budget or commute tolerance.");
      confidenceScore = 30;
    }

    this.log("Validation Agent", `Validation completed. Detected ${warnings.length} alerts. Trust Score: ${confidenceScore}%`);
    return {
      warnings,
      confidenceScore
    };
  },

  // 6. ORCHESTRATOR
  processQuery(mode, inputs) {
    this.clearLogs();
    this.log("Orchestrator", `Query received. Active Mode: ${mode}`);

    let status = "success";
    let intent = mode;
    let confidence_score = 90;
    let recommendations = [];
    let insights = [];
    let warnings = [];
    let tradeoffs = [];
    let missing_information = [];
    let fallback_options = [];
    let summary = "";
    let mapFocusAreas = [];
    let heatmapRequired = false;
    let commuteRoutes = [];

    try {
      if (mode === "lifestyle_matchmaking" || mode === "commute_analysis" || mode === "locality_recommendation" || mode === "property_comparison") {
        // Run Lifestyle Matchmaker
        const rawResults = this.runLifestyleMatchmaking(inputs);
        
        // Run Validation Agent
        const validation = this.runValidation(inputs, rawResults, false);
        warnings = validation.warnings;
        confidence_score = validation.confidenceScore;

        if (rawResults.length > 0) {
          // Take top 3 as principal recommendations
          recommendations = rawResults.slice(0, 3);
          
          // Formulate tradeoffs and insights
          recommendations.forEach(rec => {
            tradeoffs = [...tradeoffs, ...rec.tradeoffs];
          });
          // Unique tradeoffs
          tradeoffs = [...new Set(tradeoffs)];

          // Fallbacks: properties with lower scores or surrounding regions
          fallback_options = rawResults.slice(3, 5).map(rec => ({
            id: rec.property.id,
            title: rec.property.title,
            rent: rec.property.rent,
            locality: LOCALITY_STATS[rec.property.locality].name,
            reason: `Alternative option in ${LOCALITY_STATS[rec.property.locality].name} with matching amenities.`
          }));

          // Gather focus areas and routes for visualization
          const targetHub = OFFICE_HUBS[inputs.officeHub || "connaught_place"];
          mapFocusAreas = recommendations.map(rec => ({
            lat: rec.property.lat,
            lng: rec.property.lng,
            label: rec.property.title
          }));
          if (targetHub) {
            mapFocusAreas.push({ lat: targetHub.lat, lng: targetHub.lng, label: targetHub.name });
            
            // Draw commute routes
            commuteRoutes = recommendations.map(rec => ({
              from: [rec.property.lat, rec.property.lng],
              to: [targetHub.lat, targetHub.lng],
              propertyName: rec.property.title,
              estimatedMins: rec.commute.estimatedMins
            }));
          }

          summary = `Identified ${recommendations.length} property recommendations with commute focus to ${targetHub ? targetHub.name : 'office hub'}. Combined agent trust is ${confidence_score}%.`;
          status = warnings.length > 0 ? "partial_success" : "success";

          // Generate general market insights for the matched localities
          const uniqueLocalities = [...new Set(recommendations.map(r => r.property.locality))];
          insights = uniqueLocalities.map(loc => {
            const m = LOCALITY_STATS[loc];
            return `${m.name} exhibits a ${m.priceTrend} rent shift. Livability score is ${m.livabilityScore}/100 with ${m.rentalCompetitiveness} competition.`;
          });

          heatmapRequired = true;
        } else {
          status = "failed";
          summary = "Failed to match properties based on strict budget constraint.";
        }
      } 
      else if (mode === "listing_generation" || mode === "multimodal_listing_builder") {
        // Run Listing Generator Agent
        const results = this.runListingGeneration(inputs);
        const { generatedListing, missingFields } = results;

        // Run Validation
        const validation = this.runValidation(inputs, results, true);
        warnings = validation.warnings;
        confidence_score = validation.confidenceScore;
        missing_information = missingFields;

        recommendations = [generatedListing];
        summary = `Drafted a professional property listing containing ${generatedListing.amenities.length} inferred features. AI confidence at ${confidence_score}%.`;
        status = missing_information.length > 0 ? "clarification_needed" : "success";

        insights = [
          `Suggested rent benchmark is computed at ${generatedListing.suggestedPricingRange} based on semantic description.`,
          `Verified details: BHK configuration (${generatedListing.bedrooms || 'Pending'}), Amenities list (${generatedListing.amenities.length} items).`
        ];
      }
      else if (mode === "market_analysis") {
        const localityKey = inputs.locality || "saket";
        const marketData = this.runMarketAnalysis(localityKey);

        summary = `Market health evaluation for ${marketData.name} completed successfully.`;
        insights = [
          `Livability score of ${marketData.livabilityScore}/100 and walkability of ${marketData.walkabilityScore}/100 makes it highly desirable.`,
          `Current price trends at ${marketData.priceTrend} with a rental competitiveness of ${marketData.rentalCompetitiveness}.`,
          `Investment viability rating stands at ${marketData.investmentScore}/100.`
        ];
        heatmapRequired = true;
        mapFocusAreas = PROPERTIES.filter(p => p.locality === localityKey).map(p => ({
          lat: p.lat,
          lng: p.lng,
          label: p.title
        }));
      }
    } catch (err) {
      status = "failed";
      summary = `An orchestrator system exception occurred during analysis: ${err.message}`;
      this.log("Orchestrator", `Exception caught: ${err.message}`);
    }

    const finalResponse = {
      status,
      intent,
      confidence_score,
      summary,
      recommendations,
      insights,
      warnings,
      tradeoffs,
      missing_information,
      fallback_options,
      visualization_hints: {
        map_focus_areas: mapFocusAreas,
        heatmap_required: heatmapRequired,
        commute_routes: commuteRoutes
      }
    };

    this.log("Orchestrator", `Final compiled JSON response generated with status [${status}].`);
    return finalResponse;
  }
};
