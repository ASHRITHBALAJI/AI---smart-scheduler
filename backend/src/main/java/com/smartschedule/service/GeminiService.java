package com.smartschedule.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class GeminiService {

    @Value("${gemini.api-key}")
    private String apiKey;

    @Value("${gemini.url}")
    private String geminiUrl;

    private final ObjectMapper objectMapper = new ObjectMapper();
    private final HttpClient httpClient = HttpClient.newHttpClient();

    public String generateContent(String prompt, boolean forceJson) {
        if (apiKey == null || apiKey.trim().isEmpty() || apiKey.startsWith("AQ.Ab8RN6")) {
            // Automatically use offline fallback for default/unconfigured example key to save time
            System.out.println("Using offline fallback scheduler for default/unconfigured API key.");
            return getFallbackResponse(prompt, forceJson, null);
        }

        try {
            String fullUrl = geminiUrl + "?key=" + apiKey;

            // Prepare request body
            Map<String, Object> textPart = new HashMap<>();
            textPart.put("text", prompt);

            Map<String, Object> partsContainer = new HashMap<>();
            partsContainer.put("parts", List.of(textPart));

            Map<String, Object> body = new HashMap<>();
            body.put("contents", List.of(partsContainer));

            if (forceJson) {
                Map<String, Object> generationConfig = new HashMap<>();
                generationConfig.put("responseMimeType", "application/json");
                body.put("generationConfig", generationConfig);
            }

            String requestBody = objectMapper.writeValueAsString(body);

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(fullUrl))
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(requestBody))
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());

            if (response.statusCode() != 200) {
                throw new RuntimeException("Gemini API returned error status: " + response.statusCode() + " | Body: " + response.body());
            }

            JsonNode root = objectMapper.readTree(response.body());
            JsonNode textNode = root.path("candidates")
                    .path(0)
                    .path("content")
                    .path("parts")
                    .path(0)
                    .path("text");

            if (textNode.isMissingNode()) {
                throw new RuntimeException("Could not parse response text from Gemini: " + response.body());
            }

            return textNode.asText();

        } catch (Exception e) {
            System.err.println("Gemini API call failed, using local offline fallback. Error: " + e.getMessage());
            return getFallbackResponse(prompt, forceJson, e);
        }
    }

    private String getFallbackResponse(String prompt, boolean forceJson, Exception cause) {
        if (!forceJson) {
            return generateMockChatResponse(prompt, cause);
        }
        return generateMockScheduleResponse(prompt, cause);
    }

    private String generateMockChatResponse(String prompt, Exception cause) {
        String userMessage = "";
        int msgIndex = prompt.indexOf("USER MESSAGE: ");
        if (msgIndex != -1) {
            int endMsgIndex = prompt.indexOf("\n\n", msgIndex);
            if (endMsgIndex != -1) {
                userMessage = prompt.substring(msgIndex + 14, endMsgIndex).trim();
            } else {
                userMessage = prompt.substring(msgIndex + 14).trim();
            }
        }

        String explanation = cause != null 
            ? " (Offline Mode due to: " + (cause.getMessage().contains("429") ? "API Quota Limit exceeded" : cause.getMessage()) + ")"
            : " (Offline Mode)";

        if (userMessage.toLowerCase().contains("study plan")) {
            return "Here is a structured study plan for your exams" + explanation + ":\n\n" +
                   "1. **Focus Sessions**: Dedicate 45-minute blocks for deep work on core topics (such as theory and problem sets), separated by 10-minute active breaks.\n" +
                   "2. **Active Recall**: Test yourself using flashcards or practice questions rather than re-reading notes.\n" +
                   "3. **Review**: End your day with a 15-minute summary review of today's learning to reinforce memory retention.";
        } else if (userMessage.toLowerCase().contains("workout") || userMessage.toLowerCase().contains("gym")) {
            return "Here is a quick tip to fit a workout into your routine" + explanation + ":\n\n" +
                   "- Allocate a 45-minute buffer slot right before your evening task or study block.\n" +
                   "- Use a 10-minute stretching transition to cool down and clear your mind before switching back to focused work.";
        } else if (userMessage.toLowerCase().contains("tomorrow") || userMessage.toLowerCase().contains("routine") || userMessage.toLowerCase().contains("organize")) {
            return "To organize your routine tomorrow" + explanation + ", I recommend prioritizing your top 2 high-priority tasks and scheduling them during your peak focus hours (usually morning). Restructure lower priority items for late afternoon, and ensure you lock sleep and wake times.";
        } else {
            return "I am here as your Offline Productivity Coach" + explanation + ". " +
                   "I've reviewed your active backlog and daily commitments. " +
                   "To optimize your focus, try structuring your day into 50-minute work intervals with 10-minute breaks, starting with your highest priority tasks.";
        }
    }

    private String generateMockScheduleResponse(String prompt, Exception cause) {
        try {
            // Defaults
            String dateStr = LocalDate.now().toString();
            String wakeUpStr = "07:00";
            String sleepStr = "23:00";

            // Parse Date
            int dateIdx = prompt.indexOf("on date: ");
            if (dateIdx != -1) {
                dateStr = prompt.substring(dateIdx + 9, dateIdx + 19).trim();
            }

            // Parse Wake Up Time
            int wakeIdx = prompt.indexOf("- Wake Up Time: ");
            if (wakeIdx != -1) {
                wakeUpStr = prompt.substring(wakeIdx + 16, wakeIdx + 21).trim();
            }

            // Parse Sleep Time
            int sleepIdx = prompt.indexOf("- Sleep Time: ");
            if (sleepIdx != -1) {
                sleepStr = prompt.substring(sleepIdx + 14, sleepIdx + 19).trim();
            }

            LocalDate date = LocalDate.parse(dateStr);
            LocalTime wakeUp = LocalTime.parse(wakeUpStr);
            LocalTime sleep = LocalTime.parse(sleepStr);

            // Extract tasks
            List<Map<String, Object>> tasks = new ArrayList<>();
            String[] lines = prompt.split("\n");
            for (String line : lines) {
                if (line.contains("[ID:") || line.contains("Task ID:")) {
                    try {
                        Map<String, Object> task = new HashMap<>();
                        // Extract ID
                        int idStart = line.indexOf("ID:") != -1 ? line.indexOf("ID:") + 3 : line.indexOf("Task ID:") + 8;
                        int idEnd = line.indexOf("]", idStart);
                        Long id = Long.parseLong(line.substring(idStart, idEnd).trim());
                        task.put("id", id);

                        // Extract Title
                        int titleStart = line.indexOf("Title: ") != -1 ? line.indexOf("Title: ") + 7 : line.indexOf("] ") + 2;
                        int titleEnd = line.indexOf(" |", titleStart);
                        if (titleEnd == -1) titleEnd = line.length();
                        String title = line.substring(titleStart, titleEnd).trim();
                        task.put("title", title);

                        // Extract Priority
                        String priority = "MEDIUM";
                        if (line.contains("Priority: ")) {
                            int prioStart = line.indexOf("Priority: ") + 10;
                            int prioEnd = line.indexOf(" |", prioStart);
                            if (prioEnd == -1) prioEnd = line.length();
                            priority = line.substring(prioStart, prioEnd).trim();
                        }
                        task.put("priority", priority);

                        // Extract Duration
                        int duration = 45; // default
                        if (line.contains("Duration: ")) {
                            int durStart = line.indexOf("Duration: ") + 10;
                            int durEnd = line.indexOf(" mins", durStart);
                            if (durEnd != -1) {
                                duration = Integer.parseInt(line.substring(durStart, durEnd).trim());
                            }
                        }
                        task.put("duration", duration);

                        tasks.add(task);
                    } catch (Exception e) {
                        // skip line if parse fails
                    }
                }
            }

            // Extract Fixed commitments
            List<Map<String, Object>> commitments = new ArrayList<>();
            for (String line : lines) {
                if (line.contains("[Start:") && line.contains("End:")) {
                    try {
                        Map<String, Object> commitment = new HashMap<>();
                        int titleStart = line.indexOf("- ") + 2;
                        int titleEnd = line.indexOf(" [", titleStart);
                        String title = line.substring(titleStart, titleEnd).trim();
                        commitment.put("title", title);

                        int startIdx = line.indexOf("Start: ") + 7;
                        int startEnd = line.indexOf(",", startIdx);
                        String startISO = line.substring(startIdx, startEnd).trim();
                        commitment.put("startTime", LocalDateTime.parse(startISO));

                        int endIdx = line.indexOf("End: ") + 5;
                        int endEnd = line.indexOf("]", endIdx);
                        String endISO = line.substring(endIdx, endEnd).trim();
                        commitment.put("endTime", LocalDateTime.parse(endISO));

                        commitments.add(commitment);
                    } catch (Exception e) {
                        // skip
                    }
                }
            }

            // Let's build a simple schedule
            List<Map<String, Object>> scheduleItems = new ArrayList<>();
            LocalDateTime currentPtr = LocalDateTime.of(date, wakeUp);
            LocalDateTime endPtr = LocalDateTime.of(date, sleep);

            // Add wake up event
            Map<String, Object> wakeUpItem = new HashMap<>();
            wakeUpItem.put("title", "Wake Up & Morning Routine");
            wakeUpItem.put("description", "Start the day with fresh energy");
            wakeUpItem.put("startTime", currentPtr.toString());
            currentPtr = currentPtr.plusMinutes(30);
            wakeUpItem.put("endTime", currentPtr.toString());
            wakeUpItem.put("type", "BUFFER");
            wakeUpItem.put("priority", "NONE");
            wakeUpItem.put("taskId", null);
            scheduleItems.add(wakeUpItem);

            // Process commitments and tasks
            // We want to sort tasks by priority (HIGH -> MEDIUM -> LOW)
            tasks.sort((t1, t2) -> {
                String p1 = (String) t1.get("priority");
                String p2 = (String) t2.get("priority");
                return getPriorityWeight(p2) - getPriorityWeight(p1);
            });

            for (Map<String, Object> task : tasks) {
                int duration = (int) task.get("duration");
                LocalDateTime taskStart = currentPtr;
                LocalDateTime taskEnd = currentPtr.plusMinutes(duration);

                // Check conflict with commitments
                boolean conflict = false;
                for (Map<String, Object> commitment : commitments) {
                    LocalDateTime cStart = (LocalDateTime) commitment.get("startTime");
                    LocalDateTime cEnd = (LocalDateTime) commitment.get("endTime");
                    if (taskEnd.isAfter(cStart) && taskStart.isBefore(cEnd)) {
                        conflict = true;
                        // Move ptr after the commitment
                        currentPtr = cEnd;
                        taskStart = currentPtr;
                        taskEnd = currentPtr.plusMinutes(duration);
                        break;
                    }
                }

                if (taskEnd.isAfter(endPtr)) {
                    break; // no more time today
                }

                // Add Task
                Map<String, Object> item = new HashMap<>();
                item.put("title", task.get("title"));
                item.put("description", "Focus block to work on " + task.get("title"));
                item.put("startTime", taskStart.toString());
                item.put("endTime", taskEnd.toString());
                item.put("type", "TASK");
                item.put("priority", task.get("priority"));
                item.put("taskId", task.get("id"));
                scheduleItems.add(item);

                currentPtr = taskEnd;

                // Add a break after task
                if (currentPtr.plusMinutes(10).isBefore(endPtr)) {
                    Map<String, Object> breakItem = new HashMap<>();
                    breakItem.put("title", "Rest Break");
                    breakItem.put("description", "Take a short break to restore energy");
                    breakItem.put("startTime", currentPtr.toString());
                    currentPtr = currentPtr.plusMinutes(10);
                    breakItem.put("endTime", currentPtr.toString());
                    breakItem.put("type", "BREAK");
                    breakItem.put("priority", "NONE");
                    breakItem.put("taskId", null);
                    scheduleItems.add(breakItem);
                }
            }

            // Put fixed commitments into the items list as well
            for (Map<String, Object> commitment : commitments) {
                Map<String, Object> item = new HashMap<>();
                item.put("title", commitment.get("title"));
                item.put("description", "Fixed schedule commitment");
                item.put("startTime", commitment.get("startTime").toString());
                item.put("endTime", commitment.get("endTime").toString());
                item.put("type", "FIXED_COMMITMENT");
                item.put("priority", "NONE");
                item.put("taskId", null);
                scheduleItems.add(item);
            }

            // Put sleep event if there is remaining time
            if (currentPtr.isBefore(endPtr)) {
                Map<String, Object> sleepItem = new HashMap<>();
                sleepItem.put("title", "Wind Down & Sleep");
                sleepItem.put("description", "Prepare for sleep");
                sleepItem.put("startTime", currentPtr.toString());
                sleepItem.put("endTime", endPtr.toString());
                sleepItem.put("type", "BUFFER");
                sleepItem.put("priority", "NONE");
                sleepItem.put("taskId", null);
                scheduleItems.add(sleepItem);
            }

            Map<String, Object> responseMap = new HashMap<>();
            String exp = "Generated locally offline. " + (cause != null ? "(Gemini API error: " + cause.getMessage() + ")" : "");
            responseMap.put("decisionExplanation", exp);
            responseMap.put("items", scheduleItems);

            return objectMapper.writeValueAsString(responseMap);

        } catch (Exception e) {
            return "{\"decisionExplanation\":\"Offline scheduler failed: " + e.getMessage() + "\",\"items\":[]}";
        }
    }

    private int getPriorityWeight(String priority) {
        if ("HIGH".equalsIgnoreCase(priority)) return 3;
        if ("MEDIUM".equalsIgnoreCase(priority)) return 2;
        if ("LOW".equalsIgnoreCase(priority)) return 1;
        return 0;
    }
}
