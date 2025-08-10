// Huex - Human Readable Regex Builder
// A TypeScript library that makes regular expressions easy to write and understand

export interface ValidationResult {
  success: boolean;
  errors: string[];
}

export interface RegexPattern {
  pattern: string;
  patternDescription: string;
}

export class HuexBuilder {
  private pattern: string = '';
  private patternDescription: string = '';
  private flags: string = '';

  // Basic pattern building methods
  start(): this {
    this.pattern += '^';
    return this;
  }

  end(): this {
    this.pattern += '$';
    return this;
  }

  // Character classes
  letter(): this {
    this.pattern += '[a-zA-Z]';
    return this;
  }

  digit(): this {
    this.pattern += '\\d';
    return this;
  }

  lowercase(): this {
    this.pattern += '[a-z]';
    return this;
  }

  uppercase(): this {
    this.pattern += '[A-Z]';
    return this;
  }

  alphanumeric(): this {
    this.pattern += '[a-zA-Z0-9]';
    return this;
  }

  whitespace(): this {
    this.pattern += '\\s';
    return this;
  }

  word(): this {
    this.pattern += '\\w';
    return this;
  }

  // Quantifiers
  oneOrMore(): this {
    this.pattern += '+';
    return this;
  }

  zeroOrMore(): this {
    this.pattern += '*';
    return this;
  }

  optional(): this {
    this.pattern += '?';
    return this;
  }

  exactly(count: number): this {
    this.pattern += `{${count}}`;
    return this;
  }

  atLeast(count: number): this {
    this.pattern += `{${count},}`;
    return this;
  }

  atMost(count: number): this {
    this.pattern += `{0,${count}}`;
    return this;
  }

  between(min: number, max: number): this {
    this.pattern += `{${min},${max}}`;
    return this;
  }

  // Custom characters and patterns
  char(chars: string): this {
    // Escape special regex characters
    const escaped = chars.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    this.pattern += `[${escaped}]`;
    return this;
  }

  notChar(chars: string): this {
    const escaped = chars.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    this.pattern += `[^${escaped}]`;
    return this;
  }

  literal(text: string): this {
    const escaped = text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    this.pattern += escaped;
    return this;
  }

  // Special patterns
  email(): this {
    this.pattern += '[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}';
    return this;
  }

  url(): this {
    this.pattern += 'https?://[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}(/\\S*)?';
    return this;
  }

  phone(): this {
    this.pattern += '\\+?[1-9]\\d{1,14}';
    return this;
  }

  ipv4(): this {
    this.pattern += '\\b(?:\\d{1,3}\\.){3}\\d{1,3}\\b';
    return this;
  }

  // Password patterns
  strongPassword(): this {
    this.pattern += '(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]';
    return this;
  }

  // Grouping and alternation
  group(pattern: string | (() => HuexBuilder)): this {
    if (typeof pattern === 'function') {
      const builder = pattern();
      this.pattern += `(${builder.getPattern()})`;
    } else {
      this.pattern += `(${pattern})`;
    }
    return this;
  }

  or(pattern: string | (() => HuexBuilder)): this {
    if (typeof pattern === 'function') {
      const builder = pattern();
      this.pattern += `|${builder.getPattern()}`;
    } else {
      this.pattern += `|${pattern}`;
    }
    return this;
  }

  // Combining patterns
  use(otherBuilder: HuexBuilder): this {
    this.pattern += otherBuilder.getPattern();
    if (otherBuilder.getDescription()) {
      this.patternDescription += (this.patternDescription ? ' and ' : '') + otherBuilder.getDescription();
    }
    return this;
  }

  // Flags
  caseInsensitive(): this {
    this.flags += 'i';
    return this;
  }

  global(): this {
    this.flags += 'g';
    return this;
  }

  multiline(): this {
    this.flags += 'm';
    return this;
  }

  // Description and validation
  setDescription(desc: string): this {
    this.patternDescription = desc;
    return this;
  }

  description(desc: string): this {
    return this.setDescription(desc);
  }

  getPattern(): string {
    return this.pattern;
  }

  getDescription(): string {
    return this.patternDescription;
  }

  getFlags(): string {
    return this.flags;
  }

  // Testing methods
  test(input: string): ValidationResult {
    const regex = new RegExp(this.pattern, this.flags);
    const success = regex.test(input);
    
    return {
      success,
      errors: success ? [] : [this.patternDescription || 'Input does not match the required pattern']
    };
  }

  match(input: string): string[] | null {
    const regex = new RegExp(this.pattern, this.flags);
    return input.match(regex);
  }

  replace(input: string, replacement: string): string {
    const regex = new RegExp(this.pattern, this.flags);
    return input.replace(regex, replacement);
  }

  // Build final regex
  build(): RegExp {
    return new RegExp(this.pattern, this.flags);
  }

  // Get pattern info
  getInfo(): RegexPattern {
    return {
      pattern: this.pattern,
      patternDescription: this.patternDescription
    };
  }
}

// Main function to create a new builder
export function regex(): HuexBuilder {
  return new HuexBuilder();
}

// Pre-built common patterns
export const patterns = {
  email: () => regex().email().setDescription('Must be a valid email address'),
  
  url: () => regex().url().setDescription('Must be a valid URL'),
  
  phone: () => regex().phone().setDescription('Must be a valid phone number'),
  
  ipv4: () => regex().ipv4().setDescription('Must be a valid IPv4 address'),
  
  strongPassword: () => regex()
    .start()
    .strongPassword()
    .between(8, 128)
    .end()
    .setDescription('Password must be 8-128 characters with at least one lowercase, uppercase, digit, and special character'),
  
  username: () => regex()
    .start()
    .letter()
    .between(6, 20)
    .end()
    .setDescription('Username must be 6-20 letters only'),
  
  alphanumeric: () => regex()
    .start()
    .alphanumeric()
    .oneOrMore()
    .end()
    .setDescription('Must contain only letters and numbers'),
  
  numeric: () => regex()
    .start()
    .digit()
    .oneOrMore()
    .end()
    .setDescription('Must contain only numbers'),
  
  alphabetic: () => regex()
    .start()
    .letter()
    .oneOrMore()
    .end()
    .setDescription('Must contain only letters'),
  
  minLength: (min: number) => regex()
    .start()
    .notChar('')
    .atLeast(min)
    .end()
    .setDescription(`Must be at least ${min} characters long`),
  
  maxLength: (max: number) => regex()
    .start()
    .notChar('')
    .atMost(max)
    .end()
    .setDescription(`Must be at most ${max} characters long`),
  
  lengthBetween: (min: number, max: number) => regex()
    .start()
    .notChar('')
    .between(min, max)
    .end()
    .setDescription(`Must be between ${min} and ${max} characters long`),
  
  noWhitespace: () => regex()
    .start()
    .notChar('\\s')
    .oneOrMore()
    .end()
    .setDescription('Must not contain whitespace'),
  
  noSpecialChars: () => regex()
    .start()
    .alphanumeric()
    .oneOrMore()
    .end()
    .setDescription('Must not contain special characters')
};

// Utility functions
export function combine(...builders: HuexBuilder[]): HuexBuilder {
  const combined = regex();
  builders.forEach(builder => {
    combined.use(builder);
  });
  return combined;
}

export function validate(input: string, ...builders: HuexBuilder[]): ValidationResult {
  const errors: string[] = [];
  
  for (const builder of builders) {
    const result = builder.test(input);
    if (!result.success) {
      errors.push(...result.errors);
    }
  }
  
  return {
    success: errors.length === 0,
    errors
  };
}

// Export default
export default regex;
