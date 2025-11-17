/**
 * BaseRepository - Abstract base class for all repositories
 * Demonstrates: Repository Pattern, Abstraction, Encapsulation
 */
class BaseRepository {
  constructor(model, modelName) {
    if (new.target === BaseRepository) {
      throw new TypeError('Cannot construct BaseRepository instances directly');
    }
    this.model = model;
    this.modelName = modelName;
  }

  /**
   * Find all documents with optional filters
   * Demonstrates: Encapsulation
   */
  async findAll(filter = {}, options = {}) {
    try {
      const { 
        limit = 100, 
        skip = 0, 
        sort = {}, 
        populate = [] 
      } = options;

      let query = this.model.find(filter);

      if (limit) query = query.limit(limit);
      if (skip) query = query.skip(skip);
      if (Object.keys(sort).length) query = query.sort(sort);
      
      // Handle population
      if (populate.length > 0) {
        populate.forEach(pop => {
          query = query.populate(pop);
        });
      }

      return await query.exec();
    } catch (error) {
      throw new Error(`Error finding ${this.modelName}: ${error.message}`);
    }
  }

  /**
   * Find document by ID
   */
  async findById(id, populate = []) {
    try {
      let query = this.model.findById(id);
      
      if (populate.length > 0) {
        populate.forEach(pop => {
          query = query.populate(pop);
        });
      }

      return await query.exec();
    } catch (error) {
      throw new Error(`Error finding ${this.modelName} by ID: ${error.message}`);
    }
  }

  /**
   * Find one document by filter
   */
  async findOne(filter, populate = []) {
    try {
      let query = this.model.findOne(filter);
      
      if (populate.length > 0) {
        populate.forEach(pop => {
          query = query.populate(pop);
        });
      }

      return await query.exec();
    } catch (error) {
      throw new Error(`Error finding ${this.modelName}: ${error.message}`);
    }
  }

  /**
   * Create new document
   */
  async create(data) {
    try {
      const document = new this.model(data);
      return await document.save();
    } catch (error) {
      throw new Error(`Error creating ${this.modelName}: ${error.message}`);
    }
  }

  /**
   * Update document by ID
   */
  async updateById(id, data) {
    try {
      return await this.model.findByIdAndUpdate(
        id,
        data,
        { new: true, runValidators: true }
      );
    } catch (error) {
      throw new Error(`Error updating ${this.modelName}: ${error.message}`);
    }
  }

  /**
   * Update one document by filter
   */
  async updateOne(filter, data) {
    try {
      return await this.model.findOneAndUpdate(
        filter,
        data,
        { new: true, runValidators: true }
      );
    } catch (error) {
      throw new Error(`Error updating ${this.modelName}: ${error.message}`);
    }
  }

  /**
   * Delete document by ID
   */
  async deleteById(id) {
    try {
      return await this.model.findByIdAndDelete(id);
    } catch (error) {
      throw new Error(`Error deleting ${this.modelName}: ${error.message}`);
    }
  }

  /**
   * Delete one document by filter
   */
  async deleteOne(filter) {
    try {
      return await this.model.findOneAndDelete(filter);
    } catch (error) {
      throw new Error(`Error deleting ${this.modelName}: ${error.message}`);
    }
  }

  /**
   * Count documents
   */
  async count(filter = {}) {
    try {
      return await this.model.countDocuments(filter);
    } catch (error) {
      throw new Error(`Error counting ${this.modelName}: ${error.message}`);
    }
  }

  /**
   * Check if document exists
   */
  async exists(filter) {
    try {
      const count = await this.model.countDocuments(filter);
      return count > 0;
    } catch (error) {
      throw new Error(`Error checking ${this.modelName} existence: ${error.message}`);
    }
  }

  /**
   * Aggregate query
   */
  async aggregate(pipeline) {
    try {
      return await this.model.aggregate(pipeline);
    } catch (error) {
      throw new Error(`Error aggregating ${this.modelName}: ${error.message}`);
    }
  }
}

module.exports = BaseRepository;

