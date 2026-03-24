import { generateText, Output } from "ai"
import { z } from "zod"

export async function POST(req: Request) {
  try {
    const { url } = await req.json()

    if (!url) {
      return Response.json({ error: "URL is required" }, { status: 400 })
    }

    // Extract video ID from URL
    const videoIdMatch = url.match(
      /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([^&\n?#]+)/
    )
    const videoId = videoIdMatch?.[1]

    if (!videoId) {
      return Response.json({ error: "Invalid YouTube URL" }, { status: 400 })
    }

    // Generate mock transcript for demo (in production, you'd use YouTube Data API or a transcript service)
    const mockTranscript = generateMockTranscript(videoId)

    // Use AI to process the transcript and generate study materials
    const studyMaterialsSchema = z.object({
      videoTitle: z.string().describe("A descriptive title for the video content"),
      videoDuration: z.number().describe("Estimated video duration in seconds"),
      summary: z.string().describe("A concise 250-word executive summary of the video content"),
      notes: z.array(z.object({
        id: z.string(),
        title: z.string().describe("Topic heading"),
        content: z.string().describe("Detailed notes with bullet points and bold for must-know facts, in HTML format"),
        timestamp: z.number().describe("Timestamp in seconds when this topic starts"),
      })).describe("Structured notes segmented by logical topic changes"),
      quizzes: z.array(z.object({
        id: z.string(),
        question: z.string(),
        options: z.array(z.string()).describe("4 answer options"),
        correctAnswer: z.number().describe("Index of the correct answer (0-3)"),
        explanation: z.string().describe("Explanation of why the answer is correct"),
      })).describe("10 MCQs based on the video content"),
      flashcards: z.array(z.object({
        id: z.string(),
        term: z.string().describe("Key term or concept"),
        definition: z.string().describe("Definition or explanation"),
      })).describe("Key terms and definitions for spaced repetition"),
      readTime: z.number().describe("Estimated reading time in minutes for all notes"),
    })

    const result = await generateText({
      model: "anthropic/claude-sonnet-4",
      output: Output.object({ schema: studyMaterialsSchema }),
      prompt: `You are an expert educational content creator specializing in creating exam-ready study materials for high-stakes exams like IAS, JEE, UPSC, etc.

Analyze the following video transcript and generate comprehensive study materials:

TRANSCRIPT:
${mockTranscript}

Generate study materials following these requirements:
1. Create a compelling video title based on the content
2. Estimate the video duration (the transcript is from a video of approximately 45-60 minutes)
3. Write a concise 250-word executive summary highlighting key takeaways
4. Create 6-8 detailed notes sections, each with:
   - A clear topic heading
   - Detailed content using bullet points and <strong> tags for must-know facts
   - Use HTML formatting (lists, paragraphs, bold)
   - Include timestamps that are evenly distributed across the video duration
5. Generate exactly 10 multiple-choice questions that test understanding of key concepts
6. Create 8-10 flashcards for key terms and definitions
7. Estimate the total reading time for all notes (usually 10-15 minutes for a 1-hour video)

Make the content academic, thorough, and focused on exam preparation.`,
    })

    return Response.json(result.output)
  } catch (error) {
    console.error("Error processing video:", error)
    return Response.json(
      { error: "Failed to process video" },
      { status: 500 }
    )
  }
}

function generateMockTranscript(videoId: string): string {
  // In production, this would fetch actual transcript from YouTube API
  // For demo purposes, we generate educational content
  return `
Welcome to this comprehensive lecture on Machine Learning Fundamentals. Today we'll cover the essential concepts that every student preparing for technical interviews and competitive exams needs to understand.

Chapter 1: Introduction to Machine Learning (0:00 - 10:00)
Machine learning is a subset of artificial intelligence that enables systems to learn and improve from experience without being explicitly programmed. The field has revolutionized how we approach problem-solving in technology.

There are three main types of machine learning:
1. Supervised Learning - where the algorithm learns from labeled training data
2. Unsupervised Learning - where the algorithm finds patterns in unlabeled data  
3. Reinforcement Learning - where an agent learns through interaction with an environment

Key concept: The bias-variance tradeoff is fundamental to understanding model performance. High bias leads to underfitting, while high variance leads to overfitting.

Chapter 2: Supervised Learning Algorithms (10:00 - 25:00)
Linear Regression is used for predicting continuous values. The model assumes a linear relationship between input features and the target variable. The cost function commonly used is Mean Squared Error (MSE).

Logistic Regression, despite its name, is used for classification problems. It uses the sigmoid function to output probabilities between 0 and 1.

Decision Trees are versatile algorithms that can handle both classification and regression. They work by recursively splitting the data based on feature values. Important parameters include max_depth, min_samples_split, and criterion.

Random Forests are ensemble methods that combine multiple decision trees to improve accuracy and reduce overfitting. They use bagging (bootstrap aggregating) to create diverse trees.

Support Vector Machines (SVM) find the optimal hyperplane that maximally separates different classes. The kernel trick allows SVMs to handle non-linearly separable data.

Chapter 3: Deep Learning Foundations (25:00 - 40:00)
Neural networks are inspired by biological neurons. A perceptron is the simplest form of a neural network. Key components include:
- Weights and biases
- Activation functions (ReLU, sigmoid, tanh)
- Forward propagation
- Backpropagation for training

Convolutional Neural Networks (CNNs) are specialized for image processing. They use:
- Convolutional layers with filters/kernels
- Pooling layers for dimensionality reduction
- Feature maps that detect patterns

Recurrent Neural Networks (RNNs) are designed for sequential data. LSTM (Long Short-Term Memory) and GRU (Gated Recurrent Unit) solve the vanishing gradient problem.

Chapter 4: Model Evaluation and Optimization (40:00 - 55:00)
Cross-validation is essential for unbiased model evaluation. K-fold cross-validation is the most common approach.

Important metrics:
- Accuracy, Precision, Recall, F1-Score for classification
- MSE, RMSE, MAE, R-squared for regression
- AUC-ROC curve for binary classification

Hyperparameter tuning can be done through:
- Grid Search
- Random Search
- Bayesian Optimization

Regularization techniques prevent overfitting:
- L1 (Lasso) - adds absolute value of weights to loss
- L2 (Ridge) - adds squared weights to loss
- Dropout - randomly deactivates neurons during training

Video ID reference: ${videoId}
`
}
