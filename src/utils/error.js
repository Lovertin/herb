class BaseError extends Error {
  constructor(msg) {
    super(msg);
    this.name = this.constructor.name;
  }
}

class HerbCombinationDetectionError extends BaseError {
  constructor(msg) {
    super(`During herb combination detection: ${msg}`);
  }
}

class CorrelationAnalysisError extends BaseError {
  constructor(msg) {
    super(`During correlation analysis: ${msg}`);
  }
}

class AnalysisError extends BaseError {
  constructor(msg, cause) {
    super(msg);
    this.cause = cause;
  }
}

class SessionExpiredError extends BaseError {
  constructor(msg) {
    super(msg);
  }
}

class UploadError extends BaseError {
  constructor(msg) {
    super(msg);
  }
}

class InvalidParamError extends BaseError {
  constructor(msg) {
    super(msg);
  }
}

class TargetHerbNumError extends InvalidParamError {
  constructor(num) {
    super(`The number of target herbs is invalid: ${num}`);
  }
}


export { HerbCombinationDetectionError, CorrelationAnalysisError, AnalysisError, SessionExpiredError, UploadError, TargetHerbNumError }